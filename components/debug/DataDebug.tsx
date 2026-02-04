'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export function DataDebug() {
    const [dbTest, setDbTest] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        testDatabase();
    }, []);

    const testDatabase = async () => {
        try {
            console.log('🔍 Testing database connection...');
            
            // Test 1: Conexión básica
            const { data: profiles, error: profilesError } = await supabase
                .from('profiles')
                .select('id, email, role')
                .limit(1);

            if (profilesError) {
                setError(`Profiles error: ${profilesError.message}`);
                return;
            }

            // Test 2: Productos del cafetín
            const { data: productos, error: productosError } = await supabase
                .from('cafetin_items')
                .select('*')
                .limit(5);

            if (productosError) {
                setError(`Productos error: ${productosError.message}`);
                return;
            }

            // Test 3: Posts de red social
            const { data: posts, error: postsError } = await supabase
                .from('posts')
                .select('*')
                .limit(5);

            if (postsError) {
                setError(`Posts error: ${postsError.message}`);
                return;
            }

            setDbTest({
                profiles: profiles?.length || 0,
                productos: productos?.length || 0,
                posts: posts?.length || 0,
                profilesData: profiles,
                productosData: productos,
                postsData: posts
            });

        } catch (err: any) {
            setError(`Connection error: ${err.message}`);
        }
    };

    if (typeof window === 'undefined') return null;

    return (
        <div className="fixed bottom-4 left-4 bg-blue-900 text-white p-4 rounded-lg text-xs max-w-md z-50 opacity-95 max-h-96 overflow-y-auto">
            <h3 className="font-bold mb-2">🔍 Database Debug</h3>
            
            {error ? (
                <div className="text-red-300">
                    <p><strong>ERROR:</strong> {error}</p>
                </div>
            ) : dbTest ? (
                <div className="space-y-2">
                    <p><strong>✅ DB Connected</strong></p>
                    <p><strong>Profiles:</strong> {dbTest.profiles}</p>
                    <p><strong>Productos:</strong> {dbTest.productos}</p>
                    <p><strong>Posts:</strong> {dbTest.posts}</p>
                    
                    <details className="mt-2">
                        <summary className="cursor-pointer text-yellow-300">Ver datos</summary>
                        <pre className="text-xs mt-1 bg-black p-2 rounded">
                            {JSON.stringify(dbTest, null, 2)}
                        </pre>
                    </details>
                </div>
            ) : (
                <p>⏳ Testing database...</p>
            )}
            
            <button 
                onClick={testDatabase}
                className="mt-2 px-2 py-1 bg-blue-600 rounded text-xs hover:bg-blue-500"
            >
                🔄 Test Again
            </button>
        </div>
    );
}

