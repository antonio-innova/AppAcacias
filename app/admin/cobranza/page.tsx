'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface AlumnoDeuda {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    total_deuda: number;
    deudas_pendientes: number;
}

export default function AdminCobranzaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [alumnos, setAlumnos] = useState<AlumnoDeuda[]>([]);
    const [filteredAlumnos, setFilteredAlumnos] = useState<AlumnoDeuda[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin') {
                router.push('/');
                return;
            }
            fetchAlumnos();
        }
    }, [authLoading, profile]);

    useEffect(() => {
        if (searchTerm === '') {
            setFilteredAlumnos(alumnos);
        } else {
            const filtered = alumnos.filter(alumno =>
                alumno.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
                alumno.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
                alumno.cedula.includes(searchTerm)
            );
            setFilteredAlumnos(filtered);
        }
    }, [searchTerm, alumnos]);

    const fetchAlumnos = async () => {
        try {
            setLoading(true);

            // Obtener todos los alumnos
            const { data: usuarios, error: usuariosError } = await supabase
                .from('users')
                .select('id, nombres, apellidos, cedula')
                .eq('role', 'alumno');

            if (usuariosError) throw usuariosError;

            // Para cada alumno, calcular su deuda total
            const alumnosConDeuda = await Promise.all(
                usuarios.map(async (alumno: any) => {
                    const { data: deudas, error: deudasError } = await supabase
                        .from('deudas')
                        .select('monto, estado')
                        .eq('alumno_id', alumno.id);

                    if (deudasError) throw deudasError;

                    const deudasPendientes = deudas?.filter((d: any) => d.estado === 'pendiente') || [];
                    const totalDeuda = deudasPendientes.reduce((sum: any, d: any) => sum + d.monto, 0);

                    return {
                        ...alumno,
                        total_deuda: totalDeuda,
                        deudas_pendientes: deudasPendientes.length
                    };
                })
            );

            setAlumnos(alumnosConDeuda);
            setFilteredAlumnos(alumnosConDeuda);

        } catch (error: any) {
            console.error('Error fetching alumnos:', error);
            setToast({ message: 'Error al cargar alumnos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Admin</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Cobranza
                        </h1>
                    </div>
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Buscador */}
                <div className="mb-6">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Buscar por nombre o cédula..."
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
                </div>

                {/* Botones de Acción */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <Link href="/admin/cobranza/nueva-deuda">
                        <button className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Nueva Deuda
                        </button>
                    </Link>
                    <Link href="/admin/cobranza/crear-masiva">
                        <button className="w-full bg-white hover:bg-gray-50 text-neutral-900 font-bold py-4 rounded-2xl border-2 border-gray-200 transition-colors flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Deuda Masiva
                        </button>
                    </Link>
                </div>

                {/* Lista de Alumnos */}
                {filteredAlumnos.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No se encontraron alumnos
                        </h3>
                        <p className="text-gray-600">
                            {searchTerm ? 'Intenta con otro término de búsqueda' : 'No hay alumnos registrados'}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {filteredAlumnos.map((alumno) => (
                            <Link key={alumno.id} href={`/admin/cobranza/alumno/${alumno.id}`}>
                                <Card className="p-5 hover:shadow-lg transition-all cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        {/* Avatar */}
                                        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                                            <span className="text-xl font-bold text-red-600">
                                                {alumno.nombres?.charAt(0) || 'A'}
                                            </span>
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-neutral-900 text-lg truncate">
                                                {alumno.nombres} {alumno.apellidos}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                Cédula: {alumno.cedula}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {alumno.deudas_pendientes} deuda{alumno.deudas_pendientes !== 1 ? 's' : ''} pendiente{alumno.deudas_pendientes !== 1 ? 's' : ''}
                                            </p>
                                        </div>

                                        {/* Deuda */}
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-xl font-bold text-red-600">
                                                ${alumno.total_deuda.toFixed(2)}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Deuda total
                                            </p>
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

                {/* Floating Action Button */}
                <button
                    onClick={() => router.push('/admin/cobranza/nueva-deuda')}
                    className="fixed bottom-24 right-8 w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center text-3xl transition-transform hover:scale-110"
                >
                    +
                </button>
            </div>

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/admin')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs">Home</span>
                    </button>
                    <button
                        onClick={() => router.push('/admin/cobranza')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                        </svg>
                        <span className="text-xs font-semibold">Cobranza</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span className="text-xs">Informes</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-xs">Más</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

