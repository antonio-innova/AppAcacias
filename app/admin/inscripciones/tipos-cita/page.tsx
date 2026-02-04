'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface TipoCita {
    id: string;
    nombre: string;
    descripcion: string;
    duracion_minutos: number;
    color: string;
    activo: boolean;
}

export default function GestionTiposCitaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [tipos, setTipos] = useState<TipoCita[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        duracion_minutos: '30',
        color: '#3B82F6'
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchTipos();
        }
    }, [authLoading, profile]);

    const fetchTipos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('tipos_cita')
                .select('*')
                .order('nombre', { ascending: true });

            if (error) throw error;
            setTipos(data || []);

        } catch (error: any) {
            console.error('Error fetching tipos:', error);
            setToast({ message: 'Error al cargar tipos de cita', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.nombre) {
            setToast({ message: 'El nombre es requerido', type: 'error' });
            return;
        }

        try {
            const { error } = await supabase
                .from('tipos_cita')
                .insert({
                    nombre: formData.nombre,
                    descripcion: formData.descripcion,
                    duracion_minutos: parseInt(formData.duracion_minutos),
                    color: formData.color,
                    activo: true,
                    created_by: user?.id
                });

            if (error) throw error;

            setToast({ message: 'Tipo de cita creado', type: 'success' });
            setShowModal(false);
            setFormData({ nombre: '', descripcion: '', duracion_minutos: '30', color: '#3B82F6' });
            fetchTipos();

        } catch (error: any) {
            console.error('Error creating tipo:', error);
            setToast({ message: 'Error al crear tipo', type: 'error' });
        }
    };

    const toggleActivo = async (id: string, activo: boolean) => {
        try {
            const { error } = await supabase
                .from('tipos_cita')
                .update({ activo: !activo })
                .eq('id', id);

            if (error) throw error;
            setToast({ message: 'Estado actualizado', type: 'success' });
            fetchTipos();
        } catch (error: any) {
            console.error('Error updating:', error);
            setToast({ message: 'Error al actualizar', type: 'error' });
        }
    };

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Gestionar Tipos de Cita
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                <div className="flex justify-end mb-6">
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
                    >
                        + Nuevo Tipo de Cita
                    </button>
                </div>

                {/* Lista de tipos */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tipos.map((tipo) => (
                        <Card key={tipo.id} className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                                        style={{ backgroundColor: tipo.color }}
                                    >
                                        📅
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{tipo.nombre}</h3>
                                        <p className="text-xs text-gray-500">{tipo.duracion_minutos} min</p>
                                    </div>
                                </div>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tipo.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {tipo.activo ? 'Activo' : 'Inactivo'}
                                </span>
                            </div>

                            {tipo.descripcion && (
                                <p className="text-sm text-gray-600 mb-4">{tipo.descripcion}</p>
                            )}

                            <button
                                onClick={() => toggleActivo(tipo.id, tipo.activo)}
                                className={`w-full py-2 font-semibold rounded-lg transition-colors ${
                                    tipo.activo
                                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                }`}
                            >
                                {tipo.activo ? 'Desactivar' : 'Activar'}
                            </button>
                        </Card>
                    ))}
                </div>

                {tipos.length === 0 && (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">📋</div>
                        <p className="text-gray-500">No hay tipos de cita configurados</p>
                    </Card>
                )}
            </div>

            {/* Modal Nuevo Tipo */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-lg w-full p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Nuevo Tipo de Cita</h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    value={formData.nombre}
                                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                    placeholder="Ej: Tutoría, Reunión"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Descripción
                                </label>
                                <textarea
                                    value={formData.descripcion}
                                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                    placeholder="Breve descripción..."
                                    rows={2}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Duración (min)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.duracion_minutos}
                                        onChange={(e) => setFormData({ ...formData, duracion_minutos: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Color
                                    </label>
                                    <input
                                        type="color"
                                        value={formData.color}
                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                        className="w-full h-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
                                >
                                    Crear
                                </button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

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

