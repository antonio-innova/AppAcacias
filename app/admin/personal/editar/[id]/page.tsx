'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

export default function EditarPersonalPage() {
    const router = useRouter();
    const params = useParams();
    const personalId = params?.id as string;
    const { user, loading: authLoading } = useRequireAuth(['admin']);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        cedula: '',
        nombres: '',
        apellidos: '',
        email: '',
        telefono: '',
        direccion: '',
        tipo: 'administrativo',
        especialidad: '',
        departamento: '',
        fecha_ingreso: '',
        activo: true,
        observaciones: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && personalId) {
            fetchPersonal();
        }
    }, [authLoading, personalId]);

    const fetchPersonal = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('personal')
                .select('*')
                .eq('id', personalId)
                .maybeSingle();

            if (error) throw error;
            
            if (data) {
                setFormData({
                    cedula: data.cedula || '',
                    nombres: data.nombres || '',
                    apellidos: data.apellidos || '',
                    email: data.email || '',
                    telefono: data.telefono || '',
                    direccion: data.direccion || '',
                    tipo: data.tipo || 'administrativo',
                    especialidad: data.especialidad || '',
                    departamento: data.departamento || '',
                    fecha_ingreso: data.fecha_ingreso || '',
                    activo: data.activo !== false,
                    observaciones: data.observaciones || ''
                });
            }

        } catch (error: any) {
            console.error('Error fetching personal:', error);
            setToast({ message: 'Error al cargar personal', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setSaving(true);

            const { error } = await supabase
                .from('personal')
                .update({
                    cedula: formData.cedula,
                    nombres: formData.nombres,
                    apellidos: formData.apellidos,
                    email: formData.email,
                    telefono: formData.telefono || null,
                    direccion: formData.direccion || null,
                    tipo: formData.tipo,
                    especialidad: formData.especialidad || null,
                    departamento: formData.departamento || null,
                    fecha_ingreso: formData.fecha_ingreso || null,
                    activo: formData.activo,
                    observaciones: formData.observaciones || null
                })
                .eq('id', personalId);

            if (error) throw error;

            setToast({ message: 'Personal actualizado exitosamente', type: 'success' });
            
            setTimeout(() => {
                router.push('/admin/personal');
            }, 1500);

        } catch (error: any) {
            console.error('Error updating personal:', error);
            setToast({ message: error.message || 'Error al actualizar', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Gestión de Personal</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Editar Personal
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6">
                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Igual que nuevo pero con datos precargados */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos Personales</h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Cédula *</label>
                                    <input type="text" value={formData.cedula} onChange={(e) => setFormData({ ...formData, cedula: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Nombres *</label>
                                    <input type="text" value={formData.nombres} onChange={(e) => setFormData({ ...formData, nombres: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Apellidos *</label>
                                    <input type="text" value={formData.apellidos} onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
                                    <input type="tel" value={formData.telefono} onChange={(e) => setFormData({ ...formData, telefono: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo *</label>
                                    <select value={formData.tipo} onChange={(e) => setFormData({ ...formData, tipo: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500">
                                        <option value="administrativo">Administrativo</option>
                                        <option value="docente">Docente</option>
                                        <option value="coordinador">Coordinador</option>
                                        <option value="personal_apoyo">Personal de Apoyo</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button type="button" onClick={() => router.back()} className="flex-1 py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors">
                                Cancelar
                            </button>
                            <button type="submit" disabled={saving} className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:bg-gray-300">
                                {saving ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </form>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

