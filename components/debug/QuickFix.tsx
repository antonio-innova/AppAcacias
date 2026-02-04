'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/hooks/useAuth';

export function QuickFix() {
    const { user, profile, loading } = useAuth();
    const [testResults, setTestResults] = useState<any>({});
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const runTests = async () => {
        const results: any = {};

        // Test 1: Conexión a Supabase
        try {
            const { data, error } = await supabase.from('profiles').select('count').limit(1);
            results.supabase = error ? `Error: ${error.message}` : 'OK';
        } catch (e) {
            results.supabase = `Error: ${e}`;
        }

        // Test 2: Datos del Cafetín
        try {
            const { data, error } = await supabase.from('cafetin_items').select('*').limit(5);
            results.cafetin = error ? `Error: ${error.message}` : `${data?.length || 0} productos`;
        } catch (e) {
            results.cafetin = `Error: ${e}`;
        }

        // Test 3: Datos de Posts
        try {
            const { data, error } = await supabase.from('posts').select('*').limit(5);
            results.posts = error ? `Error: ${error.message}` : `${data?.length || 0} posts`;
        } catch (e) {
            results.posts = `Error: ${e}`;
        }

        setTestResults(results);
    };

    useEffect(() => {
        if (!loading && user) {
            runTests();
        }
    }, [loading, user]);

    // Menú hamburguesa manual
    const menuItems = [
        { label: 'Inicio', href: '/', icon: '🏠' },
        { label: 'Cafetín', href: '/cafetin', icon: '🍔' },
        { label: 'Red Social', href: '/red-social/feed', icon: '📱' },
        { label: 'Chat', href: '/red-social/chat', icon: '💬' },
        { label: 'Radio', href: '/red-social/radio', icon: '📻' },
        { label: 'Compra Bienes', href: '/compra-bienes', icon: '🛒' },
        { label: 'Notas', href: '/notas', icon: '📚' },
        { label: 'Calendario', href: '/calendario', icon: '📅' },
        { label: 'Inscripciones', href: '/admin/inscripciones', icon: '📝' },
        { label: 'Entradas/Salidas', href: '/admin/entradas-salidas', icon: '🚪' },
    ];

    return (
        <>
            {/* Botón de menú hamburguesa fijo */}
            <button
                onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                className="fixed top-4 left-4 z-50 bg-red-500 text-white p-3 rounded-full shadow-lg hover:bg-red-600"
                style={{ zIndex: 9999 }}
            >
                🍔
            </button>

            {/* Drawer manual */}
            {isDrawerOpen && (
                <>
                    {/* Overlay */}
                    <div
                        className="fixed inset-0 bg-black bg-opacity-50 z-40"
                        onClick={() => setIsDrawerOpen(false)}
                        style={{ zIndex: 9998 }}
                    />
                    
                    {/* Menú lateral */}
                    <div
                        className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 overflow-y-auto"
                        style={{ zIndex: 9999 }}
                    >
                        {/* Header */}
                        <div className="p-4 border-b bg-primary-mustard text-white">
                            <div className="flex justify-between items-center">
                                <h2 className="text-lg font-bold">🏫 Las Acacias</h2>
                                <button
                                    onClick={() => setIsDrawerOpen(false)}
                                    className="text-white hover:bg-white hover:bg-opacity-20 p-1 rounded"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {/* Info del usuario */}
                        <div className="p-4 border-b bg-yellow-50">
                            <p className="font-semibold">{profile?.nombres || profile?.full_name || user?.email || 'Usuario'}</p>
                            <p className="text-sm text-gray-600">Rol: {profile?.role || 'Sin rol'}</p>
                        </div>

                        {/* Menú */}
                        <div className="p-4">
                            <h3 className="font-semibold mb-4">Navegación</h3>
                            <div className="space-y-2">
                                {menuItems.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsDrawerOpen(false)}
                                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        <span className="text-xl">{item.icon}</span>
                                        <span>{item.label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Diagnóstico */}
                        <div className="p-4 border-t bg-gray-50">
                            <h3 className="font-semibold mb-2">🔍 Diagnóstico</h3>
                            <div className="text-xs space-y-1">
                                <p><strong>Supabase:</strong> {testResults.supabase || 'Probando...'}</p>
                                <p><strong>Cafetín:</strong> {testResults.cafetin || 'Probando...'}</p>
                                <p><strong>Posts:</strong> {testResults.posts || 'Probando...'}</p>
                                <p><strong>Usuario:</strong> {user ? 'Conectado' : 'Desconectado'}</p>
                                <p><strong>Perfil:</strong> {profile ? 'Cargado' : 'Sin cargar'}</p>
                            </div>
                            <button
                                onClick={runTests}
                                className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                            >
                                🔄 Probar Conexiones
                            </button>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

