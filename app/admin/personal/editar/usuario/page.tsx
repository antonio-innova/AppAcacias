'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

function EditarUsuarioContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const userId = searchParams?.get('id') ?? null;
    const { profile, loading: authLoading } = useRequireAuth();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const [formData, setFormData] = useState({
        email: '',
        nombres: '',
        apellidos: '',
        cedula: '',
        telefono: '',
        role: 'docente',
        direccion: '',
        fecha_nacimiento: '',
    });

    useEffect(() => {
        if (!authLoading && profile?.role !== 'admin') {
            router.push('/');
        } else if (!authLoading) {
            if (userId) {
                fetchUser(userId);
            } else {
                setLoading(false);
            }
        }
    }, [authLoading, profile, router, userId]);

    const fetchUser = async (id: string) => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;

            if (data) {
                setFormData({
                    email: data.email || '',
                    nombres: data.nombres || '',
                    apellidos: data.apellidos || '',
                    cedula: data.cedula || '',
                    telefono: data.telefono || '',
                    role: data.role || 'docente',
                    direccion: data.direccion || '',
                    fecha_nacimiento: data.fecha_nacimiento || '',
                });
            }
        } catch (error: any) {
            console.error('Error fetching user:', error);
            setToast({ message: 'Error al cargar usuario', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        if (!userId) return;

        try {
            const { error } = await supabase
                .from('users')
                .update({
                    nombres: formData.nombres,
                    apellidos: formData.apellidos,
                    cedula: formData.cedula,
                    telefono: formData.telefono,
                    role: formData.role,
                    direccion: formData.direccion,
                    fecha_nacimiento: formData.fecha_nacimiento,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', userId);

            if (error) throw error;

            setToast({ message: 'Usuario actualizado exitosamente', type: 'success' });

            setTimeout(() => {
                router.push('/admin/personal');
            }, 2000);

        } catch (error: any) {
            console.error('Error:', error);
            setToast({ message: error.message || 'Error al actualizar usuario', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/admin/personal')}
                        className="text-primary hover:text-primary-dark flex items-center gap-2 mb-4 transition-colors"
                    >
                        <span>←</span> Volver a Gestión de Personal
                    </button>
                    <h1 className="text-3xl font-bold text-neutral-900 flex items-center gap-3">
                        ✏️ Editar Usuario
                    </h1>
                    <p className="text-neutral-700 mt-1">
                        Modifica los datos del usuario
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-6">
                        {/* Info Card */}
                        <Card className="p-4 bg-blue-50 border-blue-200">
                            <p className="text-sm text-blue-800">
                                ℹ️ <strong>Nota:</strong> No puedes cambiar el email del usuario. Si necesitas cambiarlo, crea un nuevo usuario.
                            </p>
                        </Card>

                        {/* Email (solo lectura) */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4">
                                📧 Email
                            </h2>
                            <Input
                                value={formData.email}
                                disabled
                                className="bg-gray-100 cursor-not-allowed"
                            />
                        </Card>

                        {/* Cédula */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4">
                                🆔 Cédula de Identidad
                            </h2>
                            <Input
                                name="cedula"
                                value={formData.cedula}
                                onChange={handleChange}
                                placeholder="Ej: V-12345678"
                            />
                        </Card>

                        {/* Datos Personales */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4">
                                👤 Datos Personales
                            </h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Nombres *
                                    </label>
                                    <Input
                                        name="nombres"
                                        value={formData.nombres}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Apellidos *
                                    </label>
                                    <Input
                                        name="apellidos"
                                        value={formData.apellidos}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Fecha de Nacimiento
                                    </label>
                                    <Input
                                        type="date"
                                        name="fecha_nacimiento"
                                        value={formData.fecha_nacimiento}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Teléfono
                                    </label>
                                    <Input
                                        name="telefono"
                                        value={formData.telefono}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Dirección
                                    </label>
                                    <textarea
                                        name="direccion"
                                        value={formData.direccion}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </Card>

                        {/* Rol */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4">
                                🏷️ Rol en el Sistema
                            </h2>

                            <div className="space-y-3">
                                {[
                                    { value: 'admin', label: 'Administrador', icon: '👨‍💼', desc: 'Acceso total al sistema' },
                                    { value: 'docente', label: 'Docente', icon: '👨‍🏫', desc: 'Gestión de clases y alumnos' },
                                    { value: 'coordinador', label: 'Coordinador', icon: '📋', desc: 'Coordinación académica' },
                                    { value: 'personal', label: 'Personal', icon: '👤', desc: 'Personal administrativo' },
                                    { value: 'alumno', label: 'Alumno', icon: '🎓', desc: 'Acceso a módulos estudiantiles' },
                                ].map((role) => (
                                    <label
                                        key={role.value}
                                        className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:bg-gray-50 ${formData.role === role.value
                                            ? 'border-primary bg-primary bg-opacity-5'
                                            : 'border-gray-200'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={role.value}
                                            checked={formData.role === role.value}
                                            onChange={handleChange}
                                            className="w-5 h-5 text-primary focus:ring-primary"
                                        />
                                        <div className="ml-4 flex items-center gap-3 flex-1">
                                            <span className="text-3xl">{role.icon}</span>
                                            <div>
                                                <p className="font-semibold text-neutral-900">{role.label}</p>
                                                <p className="text-sm text-gray-600">{role.desc}</p>
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </Card>

                        {/* Botones de acción */}
                        <div className="flex gap-4">
                            <Button
                                type="button"
                                onClick={() => router.push('/admin/personal')}
                                variant="secondary"
                                className="flex-1"
                                disabled={saving}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 bg-primary hover:bg-primary-dark"
                                disabled={saving}
                            >
                                {saving ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Guardando...
                                    </span>
                                ) : (
                                    '💾 Guardar Cambios'
                                )}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default function EditarUsuarioPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        }>
            <EditarUsuarioContent />
        </Suspense>
    );
}

