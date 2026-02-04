'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function HacermeAdminPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const hacermeAdmin = async () => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch('/api/debug/hacerme-admin', {
                method: 'POST',
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Error al configurar admin');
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
            <div className="max-w-2xl mx-auto">
                <Card className="p-8">
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 mx-auto mb-4 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <span className="text-4xl">👨‍💼</span>
                        </div>
                        <h1 className="text-3xl font-bold text-neutral-900 mb-2">
                            Convertirme en Admin
                        </h1>
                        <p className="text-neutral-700">
                            Email: <strong>jdavila@iutcm.edu.ve</strong>
                        </p>
                    </div>

                    {/* Botón Principal */}
                    <div className="mb-8">
                        <Button
                            onClick={hacermeAdmin}
                            disabled={loading}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg"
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
                                '👨‍💼 Hacerme Administrador'
                            )}
                        </Button>
                    </div>

                    {/* Información */}
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                        <h3 className="font-bold text-blue-900 mb-2">ℹ️ ¿Qué hace esto?</h3>
                        <ul className="text-sm text-blue-800 space-y-2">
                            <li>• Busca tu usuario en la base de datos</li>
                            <li>• Te asigna el rol <code className="bg-blue-100 px-1 rounded">admin</code></li>
                            <li>• Actualiza tu perfil</li>
                            <li>• Te da acceso al panel de administración</li>
                        </ul>
                    </div>

                    {/* Resultado Exitoso */}
                    {result && result.success && (
                        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-6">
                            <h3 className="font-bold text-green-900 text-lg mb-4 flex items-center gap-2">
                                <span>✅</span> ¡Configurado como Admin!
                            </h3>

                            {result.usuario && (
                                <div className="bg-white rounded-lg p-4 mb-4">
                                    <h4 className="font-semibold text-neutral-900 mb-2">👤 Tu Perfil:</h4>
                                    <div className="space-y-1 text-sm">
                                        <p><strong>Email:</strong> {result.usuario.email}</p>
                                        <p><strong>Rol:</strong> 
                                            <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-semibold">
                                                {result.usuario.role}
                                            </span>
                                        </p>
                                        <p><strong>ID:</strong> <code className="text-xs">{result.usuario.id}</code></p>
                                    </div>
                                </div>
                            )}

                            {/* Instrucciones */}
                            {result.instrucciones && (
                                <div className="bg-green-100 rounded-lg p-4 mb-4">
                                    <h4 className="font-semibold text-green-900 mb-2">📋 Próximos Pasos:</h4>
                                    <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
                                        {result.instrucciones.map((inst: string, i: number) => (
                                            <li key={i}>{inst}</li>
                                        ))}
                                    </ol>
                                </div>
                            )}

                            {/* Botones de Acción */}
                            <div className="space-y-2">
                                <a
                                    href="/admin"
                                    className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center font-semibold py-3 px-4 rounded-xl transition-colors"
                                >
                                    🚀 Ir al Panel de Admin
                                </a>
                                <a
                                    href="/admin/personal"
                                    className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center font-semibold py-3 px-4 rounded-xl transition-colors"
                                >
                                    👥 Ir a Gestión de Personal
                                </a>
                            </div>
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
                                <h4 className="font-semibold text-red-900 mb-2">🔧 Solución:</h4>
                                <p className="text-xs text-red-800">
                                    Debes iniciar sesión al menos una vez con <strong>jdavila@iutcm.edu.ve</strong> para que el usuario se cree en la base de datos.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Método Manual */}
                    <div className="mt-8 border-t pt-6">
                        <h3 className="font-bold text-neutral-900 mb-4">📝 Verificación Manual</h3>
                        
                        <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-sm text-gray-700 mb-3">
                                Ejecuta esto en Supabase SQL Editor para verificar:
                            </p>
                            <div className="bg-gray-900 text-green-400 rounded p-3 text-xs overflow-x-auto">
                                <pre>{`SELECT email, role, nombres 
FROM users 
WHERE email = 'jdavila@iutcm.edu.ve';`}</pre>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

