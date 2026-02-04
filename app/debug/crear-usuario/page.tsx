'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function CrearUsuarioPruebaPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const crearUsuario = async () => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch('/api/debug/crear-usuario-prueba', {
                method: 'POST',
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Error al crear usuario');
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const resetearUsuario = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/debug/crear-usuario-prueba', {
                method: 'PUT',
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Error al resetear usuario');
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-3xl mx-auto">
                <Card className="p-8">
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 mx-auto mb-4 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <span className="text-4xl">👤</span>
                        </div>
                        <h1 className="text-3xl font-bold text-neutral-900 mb-2">
                            Crear Usuario de Prueba
                        </h1>
                        <p className="text-neutral-700">
                            Para probar el sistema de renovación de matrícula
                        </p>
                    </div>

                    {/* Botones de Acción */}
                    <div className="space-y-4 mb-8">
                        <Button
                            onClick={crearUsuario}
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Procesando...
                                </span>
                            ) : (
                                '✨ Crear Usuario de Prueba'
                            )}
                        </Button>

                        {result && (
                            <Button
                                onClick={resetearUsuario}
                                disabled={loading}
                                variant="secondary"
                                className="w-full py-4"
                            >
                                🔄 Resetear Usuario (para probar de nuevo)
                            </Button>
                        )}
                    </div>

                    {/* Información */}
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                        <h3 className="font-bold text-blue-900 mb-2">ℹ️ ¿Qué hace esto?</h3>
                        <ul className="text-sm text-blue-800 space-y-2">
                            <li>• Crea un usuario alumno en Supabase Auth</li>
                            <li>• Crea su perfil con datos de prueba</li>
                            <li>• Marca <code className="bg-blue-100 px-1 rounded">matricula_renovada = false</code></li>
                            <li>• El usuario necesitará renovar al iniciar sesión</li>
                        </ul>
                    </div>

                    {/* Resultado Exitoso */}
                    {result && result.success && (
                        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-6">
                            <h3 className="font-bold text-green-900 text-lg mb-4 flex items-center gap-2">
                                <span>✅</span> ¡Usuario Creado Exitosamente!
                            </h3>

                            {/* Credenciales */}
                            <div className="bg-white rounded-lg p-4 mb-4">
                                <h4 className="font-semibold text-neutral-900 mb-2">🔑 Credenciales de Acceso:</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-start gap-2">
                                        <span className="font-medium min-w-20">Email:</span>
                                        <code className="bg-gray-100 px-2 py-1 rounded flex-1">
                                            {result.credenciales.email}
                                        </code>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="font-medium min-w-20">Password:</span>
                                        <code className="bg-gray-100 px-2 py-1 rounded flex-1">
                                            {result.credenciales.password}
                                        </code>
                                    </div>
                                </div>
                            </div>

                            {/* Datos del Usuario */}
                            {result.usuario && (
                                <div className="bg-white rounded-lg p-4 mb-4">
                                    <h4 className="font-semibold text-neutral-900 mb-2">👤 Datos del Usuario:</h4>
                                    <div className="space-y-1 text-sm">
                                        <p><strong>Nombre:</strong> {result.usuario.nombres} {result.usuario.apellidos}</p>
                                        <p><strong>Cédula:</strong> {result.usuario.cedula}</p>
                                        <p><strong>Grado Actual:</strong> {result.usuario.grado_actual}</p>
                                        <p><strong>Sección:</strong> {result.usuario.seccion_actual}</p>
                                        <p><strong>Necesita Renovar:</strong> 
                                            <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-semibold">
                                                {result.usuario.matricula_renovada ? 'NO' : 'SÍ'}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Botón de Login */}
                            <a
                                href={result.credenciales.url}
                                className="block w-full bg-green-600 hover:bg-green-700 text-white text-center font-semibold py-3 px-4 rounded-xl transition-colors"
                            >
                                🚀 Ir al Login y Probar
                            </a>

                            {/* Instrucciones */}
                            {result.instrucciones && (
                                <div className="mt-4 bg-green-100 rounded-lg p-4">
                                    <h4 className="font-semibold text-green-900 mb-2">📋 Instrucciones:</h4>
                                    <ol className="text-xs text-green-800 space-y-1 list-decimal list-inside">
                                        {result.instrucciones.slice(0, 4).map((inst: string, i: number) => (
                                            <li key={i}>{inst}</li>
                                        ))}
                                    </ol>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
                            <h3 className="font-bold text-red-900 text-lg mb-2 flex items-center gap-2">
                                <span>⚠️</span> Error
                            </h3>
                            <p className="text-sm text-red-800 mb-4">{error}</p>
                            
                            <div className="bg-red-100 rounded-lg p-4">
                                <h4 className="font-semibold text-red-900 mb-2">🔧 Posibles Soluciones:</h4>
                                <ul className="text-xs text-red-800 space-y-1 list-disc list-inside">
                                    <li>Verifica que <code>SUPABASE_SERVICE_ROLE_KEY</code> esté en <code>.env.local</code></li>
                                    <li>Asegúrate de que la tabla <code>users</code> existe en Supabase</li>
                                    <li>Verifica los permisos de RLS en Supabase</li>
                                    <li>Revisa la consola del servidor para más detalles</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Método Manual */}
                    <div className="mt-8 border-t pt-6">
                        <h3 className="font-bold text-neutral-900 mb-4">📝 Método Manual (Supabase Dashboard)</h3>
                        
                        <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                            <div>
                                <h4 className="font-semibold text-sm mb-2">1️⃣ Crear en Authentication:</h4>
                                <p className="text-xs text-gray-700 mb-2">
                                    Ve a <strong>Authentication → Users → Add user</strong>
                                </p>
                                <div className="bg-white rounded p-3 text-xs space-y-1">
                                    <p><strong>Email:</strong> alumno.prueba@lasacacias.edu</p>
                                    <p><strong>Password:</strong> 123456</p>
                                    <p><strong>Auto Confirm:</strong> ✓</p>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-semibold text-sm mb-2">2️⃣ Ejecutar SQL:</h4>
                                <p className="text-xs text-gray-700 mb-2">
                                    Ve a <strong>SQL Editor</strong> y ejecuta:
                                </p>
                                <div className="bg-gray-900 text-green-400 rounded p-3 text-xs overflow-x-auto">
                                    <pre>{`-- Ver scripts/crear-usuario-renovacion.sql
-- para el SQL completo`}</pre>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

