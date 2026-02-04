'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RenovacionMatriculaWizard } from '@/components/auth/RenovacionMatriculaWizard';
import { supabase } from '@/lib/cachedSupabaseClient';

export default function RenovarMatriculaPage() {
    const router = useRouter();
    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadUserData() {
            try {
                // Verificar sesión
                const { data: { user } } = await supabase.auth.getUser();
                
                if (!user) {
                    router.push('/login?type=alumno');
                    return;
                }

                // Obtener datos del perfil
                const { data: profile, error } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (error) throw error;

                setUserData({
                    nombres: profile.nombres || '',
                    apellidos: profile.apellidos || '',
                    cedula: profile.cedula || '',
                    grado_actual: profile.grado_actual || 'No asignado',
                    seccion_actual: profile.seccion_actual || 'No asignado',
                });
            } catch (error) {
                console.error('Error al cargar datos:', error);
            } finally {
                setLoading(false);
            }
        }

        loadUserData();
    }, [router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-green-600 mx-auto mb-4"></div>
                    <p className="text-neutral-700">Cargando tus datos...</p>
                </div>
            </div>
        );
    }

    return <RenovacionMatriculaWizard userData={userData} />;
}

