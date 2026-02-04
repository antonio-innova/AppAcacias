'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

export default function NuevoPersonalPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth(['admin']);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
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
        fecha_ingreso: new Date().toISOString().split('T')[0],
        observaciones: '',
        password: '',
        confirmPassword: '',
        perfil: 'administrativo' // Perfil/rol del usuario en el sistema
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validaciones
        if (!formData.cedula || !formData.nombres || !formData.apellidos || !formData.email || !formData.password || !formData.perfil) {
            setToast({ message: 'Completa todos los campos requeridos', type: 'error' });
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setToast({ message: 'Las contraseñas no coinciden', type: 'error' });
            return;
        }

        if (formData.password.length < 6) {
            setToast({ message: 'La contraseña debe tener al menos 6 caracteres', type: 'error' });
            return;
        }

        try {
            setLoading(true);

            // Obtener el token de sesión
            const { data: sessionData } = await supabase.auth.getSession();
            const token = sessionData.session?.access_token;

            if (!token) {
                throw new Error('No hay sesión activa. Por favor, inicia sesión nuevamente.');
            }

            // Llamar a la API para crear el personal con usuario
            const response = await fetch('/api/admin/personal/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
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
                    observaciones: formData.observaciones || null,
                    password: formData.password,
                    perfil: formData.perfil
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error al registrar personal');
            }

            setToast({ message: 'Personal y usuario creados exitosamente', type: 'success' });
            
            setTimeout(() => {
                router.push('/admin/personal');
            }, 1500);

        } catch (error: any) {
            console.error('Error creating personal:', error);
            let errorMessage = error.message || 'Error al registrar personal';
            
            // Mensajes de error más específicos
            if (errorMessage.includes('already registered') || errorMessage.includes('already exists') || errorMessage.includes('ya existe')) {
                errorMessage = 'Ya existe un usuario registrado con este correo electrónico. Por favor, usa otro email.';
            } else if (errorMessage.includes('cedula')) {
                errorMessage = 'Ya existe personal registrado con esta cédula. Verifica los datos.';
            } else if (errorMessage.includes('password') || errorMessage.includes('contraseña')) {
                errorMessage = 'La contraseña no cumple con los requisitos mínimos.';
            }
            
            setToast({ message: errorMessage, type: 'error' });
        } finally {
            setLoading(false);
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
                        <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Registrar Nuevo Personal
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6">
                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Datos Personales */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos Personales</h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Cédula *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.cedula}
                                        onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                                        placeholder="V-12345678"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Email *
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="correo@ejemplo.com"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Nombres *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.nombres}
                                        onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                                        placeholder="Nombres"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Apellidos *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.apellidos}
                                        onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                                        placeholder="Apellidos"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Teléfono
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.telefono}
                                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                                        placeholder="04121234567"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Fecha de Ingreso
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.fecha_ingreso}
                                        onChange={(e) => setFormData({ ...formData, fecha_ingreso: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Dirección
                                </label>
                                <input
                                    type="text"
                                    value={formData.direccion}
                                    onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                                    placeholder="Dirección completa"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                />
                            </div>
                        </div>

                        {/* Datos de Usuario */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos de Usuario</h3>
                            
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                                <p className="text-sm text-blue-800">
                                    ℹ️ Se creará un usuario en el sistema con acceso según el perfil seleccionado.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Contraseña *
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            placeholder="Mínimo 6 caracteres"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 pr-12"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        >
                                            {showPassword ? '👁️' : '👁️‍🗨️'}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        La contraseña debe tener al menos 6 caracteres
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Confirmar Contraseña *
                                    </label>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        placeholder="Repite la contraseña"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Perfil en el Sistema *
                                    </label>
                                    <select
                                        value={formData.perfil}
                                        onChange={(e) => setFormData({ ...formData, perfil: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    >
                                        <option value="administrativo">Administrativo</option>
                                        <option value="profesor">Profesor</option>
                                        <option value="coordinador">Coordinador</option>
                                        <option value="mantenimiento">Mantenimiento</option>
                                        <option value="cafetin">Cafetín</option>
                                        <option value="tienda">Tienda</option>
                                        <option value="cobranza">Cobranza</option>
                                        <option value="personal_apoyo">Personal de Apoyo</option>
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        El perfil determina los permisos y accesos en el sistema
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Datos Laborales */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos Laborales</h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Tipo de Personal *
                                    </label>
                                    <select
                                        value={formData.tipo}
                                        onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    >
                                        <option value="administrativo">Administrativo</option>
                                        <option value="docente">Docente</option>
                                        <option value="coordinador">Coordinador</option>
                                        <option value="personal_apoyo">Personal de Apoyo</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Departamento
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.departamento}
                                        onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                                        placeholder="Ej: Administración"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>

                                {formData.tipo === 'docente' && (
                                    <div className="col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Especialidad
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.especialidad}
                                            onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
                                            placeholder="Ej: Matemáticas, Inglés"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Observaciones */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Observaciones
                            </label>
                            <textarea
                                value={formData.observaciones}
                                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                                rows={3}
                                placeholder="Notas adicionales..."
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                            />
                        </div>

                        {/* Botones */}
                        <div className="flex gap-4 pt-4">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="flex-1 py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Guardando...' : 'Registrar Personal'}
                            </button>
                        </div>
                    </form>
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

