'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Personal {
    id: string;
    cedula: string;
    nombres: string;
    apellidos: string;
    email: string;
    telefono: string;
    tipo: string;
    departamento: string;
    activo: boolean;
    created_at: string;
}

export default function GestionPersonalPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [personal, setPersonal] = useState<Personal[]>([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('todos');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPersonal();
        }
    }, [authLoading, profile, filtroTipo]);

    const fetchPersonal = async () => {
        try {
            setLoading(true);

            let query = supabase
                .from('personal')
                .select('*')
                .order('created_at', { ascending: false });

            if (filtroTipo !== 'todos') {
                query = query.eq('tipo', filtroTipo);
            }

            const { data, error } = await query;

            if (error) throw error;
            setPersonal(data || []);

        } catch (error: any) {
            console.error('Error fetching personal:', error);
            const errorMessage = error.message || 'Error al cargar personal';
            setToast({ 
                message: errorMessage.includes('permission') || errorMessage.includes('policy')
                    ? 'No tienes permisos para ver esta información. Verifica tu rol de usuario.'
                    : errorMessage,
                type: 'error' 
            });
        } finally {
            setLoading(false);
        }
    };

    const toggleActivo = async (id: string, activo: boolean) => {
        try {
            const { error } = await supabase
                .from('personal')
                .update({ activo: !activo })
                .eq('id', id);

            if (error) throw error;
            setToast({ message: 'Estado actualizado', type: 'success' });
            fetchPersonal();
        } catch (error: any) {
            console.error('Error updating:', error);
            setToast({ message: 'Error al actualizar', type: 'error' });
        }
    };

    const getTipoLabel = (tipo: string) => {
        const labels: { [key: string]: string } = {
            'administrativo': 'Administrativo',
            'docente': 'Docente',
            'coordinador': 'Coordinador',
            'personal_apoyo': 'Personal de Apoyo'
        };
        return labels[tipo] || tipo;
    };

    const personalFiltrado = personal.filter(p =>
        (p.nombres + ' ' + p.apellidos).toLowerCase().includes(busqueda.toLowerCase()) ||
        p.cedula?.toLowerCase().includes(busqueda.toLowerCase()) ||
        p.email?.toLowerCase().includes(busqueda.toLowerCase())
    );

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Gestión de Personal
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Búsqueda y acciones */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Buscar por nombre, cédula o email..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <button
                        onClick={() => router.push('/admin/personal/nuevo')}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
                    >
                        + Nuevo Personal
                    </button>
                </div>

                {/* Filtros */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {['todos', 'administrativo', 'docente', 'coordinador', 'personal_apoyo'].map(tipo => (
                        <button
                            key={tipo}
                            onClick={() => setFiltroTipo(tipo)}
                            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                                filtroTipo === tipo
                                    ? 'bg-red-600 text-white'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            {tipo === 'todos' ? 'Todos' : getTipoLabel(tipo)}
                        </button>
                    ))}
                </div>

                {/* Tabla de personal */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Nombre</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Cédula</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Tipo</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Departamento</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Estado</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {personalFiltrado.map((p) => (
                                    <tr key={p.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-semibold text-gray-900">{p.nombres} {p.apellidos}</p>
                                                {p.telefono && (
                                                    <p className="text-xs text-gray-500">📱 {p.telefono}</p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">{p.cedula}</td>
                                        <td className="px-6 py-4 text-sm text-gray-700">{p.email}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                                {getTipoLabel(p.tipo)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">{p.departamento || '-'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${p.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {p.activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => router.push(`/admin/personal/editar/${p.id}`)}
                                                    className="px-3 py-1 text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors"
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => toggleActivo(p.id, p.activo)}
                                                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                                                        p.activo
                                                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                    }`}
                                                >
                                                    {p.activo ? 'Desactivar' : 'Activar'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {personalFiltrado.length === 0 && (
                        <div className="p-12 text-center text-gray-500">
                            No se encontró personal
                        </div>
                    )}
                </Card>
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
