'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';

export default function CrearUsuarioPage() {
    const router = useRouter();
    const { profile, loading: authLoading } = useRequireAuth();

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        nombres: '',
        apellidos: '',
        cedula: '',
        telefono: '',
        role: 'docente',
        direccion: '',
        fecha_nacimiento: '',
    });

    React.useEffect(() => {
        if (!authLoading && profile?.role !== 'admin') {
            router.push('/');
        }
    }, [authLoading, profile, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validaciones
            if (formData.password !== formData.confirmPassword) {
                throw new Error('Las contraseñas no coinciden');
            }

            if (formData.password.length < 6) {
                throw new Error('La contraseña debe tener al menos 6 caracteres');
            }

            // NOTA: La creación de usuarios requiere un backend seguro (Node.js)
            // En la versión estática/móvil, esto no se puede ejecutar directamente por seguridad.
            // Se muestra un mensaje informativo.

            await new Promise(resolve => setTimeout(resolve, 1000)); // Simular delay

            alert('⚠️ Funcionalidad no disponible en versión móvil/estática.\n\nLa creación de usuarios requiere un servidor seguro. Por favor, utilice el panel administrativo web para crear nuevos usuarios.');

            /* 
            // Código original dependiente de API Route
            const response = await fetch('/api/admin/users/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    userData: {
                        nombres: formData.nombres,
                        apellidos: formData.apellidos,
                        cedula: formData.cedula,
                        telefono: formData.telefono,
                        role: formData.role,
                        direccion: formData.direccion,
                        fecha_nacimiento: formData.fecha_nacimiento,
                    }
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error al crear usuario');
            }

            setToast({ message: 'Usuario creado exitosamente', type: 'success' });
            
            // Redirigir después de 2 segundos
            setTimeout(() => {
                router.push('/admin/personal');
            }, 2000);
            */

        } catch (error: any) {
            console.error('Error:', error);
            setToast({ message: error.message || 'Error al crear usuario', type: 'error' });
        } finally {
            setLoading(false);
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
                        ➕ Crear Nuevo Usuario
                    </h1>
                    <p className="text-neutral-700 mt-1">
                        Completa todos los campos para crear un nuevo usuario en el sistema
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-6">
                        {/* Cédula de Identidad */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
                                🆔 Cédula de Identidad
                            </h2>
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                                <p className="text-sm text-blue-800">
                                    ℹ️ Ingresa la cédula de identidad del usuario. Este será su identificador único en el sistema.
                                </p>
                            </div>
                            <Input
                                name="cedula"
                                value={formData.cedula}
                                onChange={handleChange}
                                placeholder="Ej: V-12345678"
                                required
                                className="text-lg"
                            />
                        </Card>

                        {/* Datos Personales */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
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
                                        placeholder="Ej: Juan Carlos"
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
                                        placeholder="Ej: Pérez García"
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
                                        placeholder="Ej: 0412-1234567"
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
                                        placeholder="Dirección completa"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </Card>

                        {/* Datos de la Cuenta */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
                                🔐 Datos de la Cuenta
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Correo Electrónico *
                                    </label>
                                    <Input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="usuario@ejemplo.com"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Contraseña *
                                    </label>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Mínimo 6 caracteres"
                                            required
                                            className="pr-12"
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
                                    <label className="block text-sm font-medium text-neutral-900 mb-2">
                                        Confirmar Contraseña *
                                    </label>
                                    <Input
                                        type={showPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Repite la contraseña"
                                        required
                                    />
                                </div>
                            </div>
                        </Card>

                        {/* Rol en la App */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
                                🏷️ Rol en el Sistema
                            </h2>

                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
                                <p className="text-sm text-yellow-800">
                                    ⚠️ <strong>Importante:</strong> El rol determina los permisos y accesos que tendrá el usuario en el sistema.
                                </p>
                            </div>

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
                                disabled={loading}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 bg-primary hover:bg-primary-dark"
                                disabled={loading}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Creando...
                                    </span>
                                ) : (
                                    '✅ Crear Usuario'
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

