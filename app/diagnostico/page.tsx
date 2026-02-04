'use client';

import React from 'react';
import Link from 'next/link';

export default function DiagnosticoPage() {
    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                    <h1 className="text-3xl font-bold text-neutral-900 mb-6">
                        🔍 Diagnóstico de Rutas
                    </h1>

                    <div className="space-y-4">
                        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                            <h2 className="font-bold text-lg mb-2">✅ Página de Diagnóstico Funciona</h2>
                            <p className="text-sm text-gray-700">
                                Si puedes ver esto, el servidor de Next.js está funcionando correctamente.
                            </p>
                        </div>

                        <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4 mb-4">
                            <h2 className="font-bold text-lg mb-3">🛠️ Herramientas de Desarrollo</h2>
                            <div className="space-y-2">
                                <Link 
                                    href="/debug/hacerme-admin" 
                                    className="block w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    👨‍💼 Hacerme Administrador
                                </Link>
                                <Link 
                                    href="/debug/crear-usuario" 
                                    className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    👤 Crear Usuario de Prueba (Renovación)
                                </Link>
                            </div>
                        </div>

                        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                            <h2 className="font-bold text-lg mb-3">🔗 Enlaces de Prueba</h2>
                            <div className="space-y-2">
                                <Link 
                                    href="/welcome" 
                                    className="block w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    🎯 Ir a Pantalla de Selección (/welcome)
                                </Link>
                                
                                <Link 
                                    href="/login" 
                                    className="block w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    🔐 Ir a Login (/login)
                                </Link>
                                
                                <Link 
                                    href="/login?type=alumno" 
                                    className="block w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    🎓 Login Alumno (/login?type=alumno)
                                </Link>
                                
                                <Link 
                                    href="/login?type=personal" 
                                    className="block w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    👨‍🏫 Login Personal (/login?type=personal)
                                </Link>
                                
                                <Link 
                                    href="/register" 
                                    className="block w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    👤 Registro (/register)
                                </Link>
                                
                                <Link 
                                    href="/renovar-matricula" 
                                    className="block w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg text-center transition-colors"
                                >
                                    🔄 Renovar Matrícula (/renovar-matricula)
                                </Link>
                            </div>
                        </div>

                        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                            <h2 className="font-bold text-lg mb-2">💡 Instrucciones</h2>
                            <ol className="list-decimal list-inside text-sm text-gray-700 space-y-2">
                                <li>Si estás autenticado, cierra sesión primero</li>
                                <li>Click en "Ir a Pantalla de Selección"</li>
                                <li>Deberías ver 3 opciones de tipo de usuario</li>
                                <li>Si no funciona, haz Ctrl+Shift+R para forzar recarga</li>
                            </ol>
                        </div>

                        <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4">
                            <h2 className="font-bold text-lg mb-2">🗺️ Estructura de Rutas</h2>
                            <pre className="text-xs bg-white p-3 rounded overflow-x-auto">
{`/                 → Redirige a /welcome (si no autenticado)
/welcome          → Pantalla de selección
/login            → Login genérico
/login?type=alumno    → Login para alumnos
/login?type=personal  → Login para personal
/register         → Wizard de inscripción (6 pasos)`}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

