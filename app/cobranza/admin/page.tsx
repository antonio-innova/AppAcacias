'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

const IconClock = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const IconPlus = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);
const IconClipboardList = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
);
const IconChartBar = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);
const IconSearch = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

interface Estudiante {
    id: string;
    full_name: string;
    email: string;
    deudas_pendientes: number;
    total_adeudado: number;
}

export default function GestionCobrosPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin', 'personal_cobranza']);
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchEstudiantes();
        }
    }, [authLoading, profile]);

    const fetchEstudiantes = async () => {
        try {
            setLoading(true);

            // Obtener todas las deudas pendientes
            const { data: deudas, error } = await supabase
                .from('deudas')
                .select('estudiante_id, monto, estado')
                .in('estado', ['pendiente', 'vencido', 'verificando']);

            if (error) throw error;

            // Agrupar por estudiante
            const estudiantesMap = new Map<string, { deudas_pendientes: number; total_adeudado: number }>();

            (deudas || []).forEach((deuda: any) => {
                const current = estudiantesMap.get(deuda.estudiante_id) || { deudas_pendientes: 0, total_adeudado: 0 };
                current.deudas_pendientes += 1;
                current.total_adeudado += Number(deuda.monto);
                estudiantesMap.set(deuda.estudiante_id, current);
            });

            // Obtener información de estudiantes
            const estudianteIds = Array.from(estudiantesMap.keys());
            if (estudianteIds.length === 0) {
                setEstudiantes([]);
                setLoading(false);
                return;
            }

            const { data: profiles } = await supabase
                .from('profiles')
                .select('id, full_name, email')
                .in('id', estudianteIds);

            const estudiantesData: Estudiante[] = (profiles || []).map((p: any) => ({
                ...p,
                ...(estudiantesMap.get(p.id) || { deudas_pendientes: 0, total_adeudado: 0 })
            }));

            setEstudiantes(estudiantesData);

        } catch (error: any) {
            console.error('Error fetching estudiantes:', error);
            setToast({ message: 'Error al cargar estudiantes', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const estudiantesFiltrados = estudiantes.filter(e =>
        e.full_name.toLowerCase().includes(busqueda.toLowerCase()) ||
        e.email.toLowerCase().includes(busqueda.toLowerCase())
    );



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Gestión de Cobros
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Barra de acciones */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <button
                        onClick={() => router.push('/cobranza/admin/verificar')}
                        className="p-4 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-xl transition-colors shadow-lg flex flex-col items-center"
                    >
                        <IconClock className="w-10 h-10 mb-2" />
                        <div className="text-sm">Verificar Pagos</div>
                    </button>
                    <button
                        onClick={() => router.push('/cobranza/admin/nueva-deuda')}
                        className="p-4 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-colors shadow-lg flex flex-col items-center"
                    >
                        <IconPlus className="w-10 h-10 mb-2" />
                        <div className="text-sm">Añadir Deuda</div>
                    </button>
                    <button
                        onClick={() => router.push('/cobranza/admin/deuda-masiva')}
                        className="p-4 bg-purple-500 hover:bg-purple-600 text-white font-semibold rounded-xl transition-colors shadow-lg flex flex-col items-center"
                    >
                        <IconClipboardList className="w-10 h-10 mb-2" />
                        <div className="text-sm">Deuda Masiva</div>
                    </button>
                    <button
                        onClick={() => router.push('/cobranza/admin/historial')}
                        className="p-4 bg-gray-700 hover:bg-gray-800 text-white font-semibold rounded-xl transition-colors shadow-lg flex flex-col items-center"
                    >
                        <IconChartBar className="w-10 h-10 mb-2" />
                        <div className="text-sm">Historial</div>
                    </button>
                </div>

                {/* Búsqueda */}
                <div className="relative mb-6">
                    <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar estudiante por nombre o cédula..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                    />
                </div>

                {/* Lista de estudiantes */}
                {estudiantesFiltrados.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="flex justify-center mb-4">
                            <LottieAnimation path="/Ok.json" className="w-24 h-24 sm:w-28 sm:h-28 min-h-[96px]" />
                        </div>
                        <p className="text-gray-500">
                            {busqueda ? 'No se encontraron estudiantes' : 'No hay deudas pendientes'}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {estudiantesFiltrados.map((estudiante) => (
                            <Card key={estudiante.id} className="p-6 hover:shadow-xl transition-shadow">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-1">
                                            {estudiante.full_name}
                                        </h3>
                                        <p className="text-sm text-gray-600">{estudiante.email}</p>
                                        <p className="text-sm text-red-600 mt-2">
                                            {estudiante.deudas_pendientes} {estudiante.deudas_pendientes === 1 ? 'deuda pendiente' : 'deudas pendientes'}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-red-600 mb-2">
                                            ${estudiante.total_adeudado.toFixed(2)}
                                        </p>
                                        <button
                                            onClick={() => router.push(`/cobranza/admin/estudiante/${estudiante.id}`)}
                                            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
                                        >
                                            Ver
                                        </button>
                                    </div>
                                </div>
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

