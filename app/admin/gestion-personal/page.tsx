'use client';

import { useState, useEffect } from 'react';
import { createUser } from '@/app/actions/create-user';
import { getPersonnel, deletePersonnel } from '@/app/actions/personnel-actions';

export default function GestionPersonalPage() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [personnel, setPersonnel] = useState<any[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    // Fetch personnel on mount
    useEffect(() => {
        loadPersonnel();
    }, []);

    async function loadPersonnel() {
        setLoadingData(true);
        const result = await getPersonnel();
        if (result.success) {
            setPersonnel(result.data);
        }
        setLoadingData(false);
    }

    async function handleDelete(id: string) {
        if (!confirm('¿Está seguro de eliminar este usuario?')) return;
        
        const result = await deletePersonnel(id);
        if (result.success) {
            setMessage({ type: 'success', text: result.message });
            loadPersonnel();
        } else {
            setMessage({ type: 'error', text: result.message || 'Error al eliminar' });
        }
    }

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        setMessage(null);

        try {
            const result = await createUser(null, formData);
            if (result.success) {
                setMessage({ type: 'success', text: result.message });
                // Reset form
                const form = document.querySelector('form') as HTMLFormElement;
                form?.reset();
                loadPersonnel(); // Reload table
            } else {
                setMessage({ type: 'error', text: result.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Ocurrió un error inesperado' });
        } finally {
            setLoading(false);
        }
    }

    const getRoleName = (role: string) => {
        const roles: Record<string, string> = {
            'personal_administrativo': 'Administrativo',
            'red_social': 'Red Social',
            'personal_cafetin': 'Cafetín',
            'personal_compra': 'Compra de Bienes',
            'personal_cobranza': 'Cobranza'
        };
        return roles[role] || role;
    };

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 text-brand-black">Gestión de Personal</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Formulario */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 sticky top-6">
                        <h2 className="text-lg font-semibold mb-4 text-brand-black">Nuevo Personal</h2>
                        
                        {message && (
                            <div className={`p-4 mb-6 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                {message.text}
                            </div>
                        )}

                        <form action={handleSubmit} className="space-y-4">
                            {/* Nombre Completo */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Nombre Completo</label>
                                <input
                                    name="nombre"
                                    type="text"
                                    required
                                    placeholder="Ej: Juan Pérez"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow/50 transition-all"
                                />
                            </div>

                            {/* Cédula */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Cédula</label>
                                <input
                                    name="cedula"
                                    type="text"
                                    required
                                    placeholder="Ej: 12345678"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow/50 transition-all"
                                />
                            </div>

                            {/* Correo Electrónico */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Correo Electrónico</label>
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    placeholder="correo@ejemplo.com"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow/50 transition-all"
                                />
                            </div>

                            {/* Contraseña */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Contraseña</label>
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    minLength={6}
                                    placeholder="******"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow/50 transition-all"
                                />
                            </div>

                            {/* Rol */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Rol Asignado</label>
                                <select
                                    name="rol"
                                    required
                                    defaultValue=""
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow/50 transition-all bg-white"
                                >
                                    <option value="" disabled>Seleccione un rol</option>
                                    <option value="personal_administrativo">Personal Administrativo</option>
                                    <option value="red_social">Red Social</option>
                                    <option value="personal_cafetin">Cafetín</option>
                                    <option value="personal_compra">Compra de Bienes</option>
                                    <option value="personal_cobranza">Cobranza</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full mt-4 bg-brand-orange hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-lg shadow-brand-orange/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Registrando...' : 'Registrar Personal'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Tabla de Resultados */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-semibold text-brand-black">Personal Registrado</h2>
                            <span className="text-xs font-medium bg-white px-3 py-1 rounded-full border border-gray-200 text-gray-500">
                                {personnel.length} usuarios
                            </span>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                                    <tr>
                                        <th className="px-6 py-4">Nombre / Cédula</th>
                                        <th className="px-6 py-4">Contacto</th>
                                        <th className="px-6 py-4">Rol</th>
                                        <th className="px-6 py-4 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loadingData ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                                                <div className="flex justify-center mb-2">
                                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-orange"></div>
                                                </div>
                                                Cargando personal...
                                            </td>
                                        </tr>
                                    ) : personnel.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                                                No hay personal registrado aún.
                                            </td>
                                        </tr>
                                    ) : (
                                        personnel.map((p) => (
                                            <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-brand-black">
                                                        {p.nombres} {p.apellidos}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {p.cedula}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-600">
                                                        {p.email}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                        ${p.role === 'personal_administrativo' ? 'bg-purple-100 text-purple-800' : 
                                                          p.role === 'personal_cobranza' ? 'bg-green-100 text-green-800' :
                                                          p.role === 'red_social' ? 'bg-blue-100 text-blue-800' :
                                                          'bg-orange-100 text-orange-800'}`}>
                                                        {getRoleName(p.role)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button 
                                                        onClick={() => handleDelete(p.id)}
                                                        className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                                                        title="Eliminar usuario"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

}
