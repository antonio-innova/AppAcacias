'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { usePerformanceOptimizer } from '@/lib/performanceOptimizer';

interface Profile {
    id: string;
    email: string;
    full_name?: string;
    nombres?: string;
    apellidos?: string;
    role: string;
    colegio_id?: string;
    avatar_url?: string; // Added avatar_url
    created_at: string;
    updated_at: string;
}

interface UseOptimizedAuthReturn {
    user: User | null;
    profile: Profile | null;
    loading: boolean;
    error: string | null;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
    retryAuth: () => Promise<void>;
}

function isAuthSessionMissingError(error: any) {
    const message = String(error?.message || '');
    const name = String(error?.name || '');
    return name === 'AuthSessionMissingError' || message.includes('Auth session missing');
}

export const useOptimizedAuth = (): UseOptimizedAuthReturn => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const {
        startOperation,
        finishOperation,
        setCache,
        getCache,
        connectionStatus,
        isLoading: isOpLoading
    } = usePerformanceOptimizer({
        maxLoadingTime: 30000,
        maxRetries: 3
    });

    const fetchProfile = useCallback(async (userId: string, useCache: boolean = true) => {
        const cacheKey = `profile-${userId}`;

        // Intentar obtener del cache primero
        if (useCache) {
            const cachedProfile = getCache(cacheKey);
            if (cachedProfile) {
                console.log('✅ Perfil obtenido del cache');
                setProfile(cachedProfile);
                return cachedProfile;
            }
        }

        try {
            startOperation('fetch-profile');

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    console.log('ℹ️ Perfil no encontrado, se creará automáticamente');
                    setProfile(null);
                    finishOperation('fetch-profile', true);
                    return null;
                }
                throw error;
            }

            const profileData = data as Profile;
            setProfile(profileData);

            // Guardar en cache por 5 minutos
            setCache(cacheKey, profileData, 300000);

            finishOperation('fetch-profile', true);
            return profileData;

        } catch (error: any) {
            console.error('❌ Error fetching profile:', error);
            setError(`Error al cargar perfil: ${error.message}`);
            finishOperation('fetch-profile', false);

            // Si es solo que no existe aún, no es un error crítico
            if (error?.code !== 'PGRST116') {
                setProfile(null);
            }
            return null;
        }
    }, [startOperation, finishOperation, setCache, getCache]);

    const handleInvalidToken = useCallback(async () => {
        try {
            console.log('🔄 Limpiando sesión inválida...');
            await supabase.auth.signOut();
            setUser(null);
            setProfile(null);
            setError(null);

            // Limpiar cache
            if (typeof window !== 'undefined') {
                localStorage.removeItem('supabase.auth.token');
                sessionStorage.clear();
            }

            router.push('/login');
        } catch (error) {
            console.error('Error al limpiar sesión:', error);
        }
    }, [router]);

    const checkUser = useCallback(async (forceRefresh: boolean = false) => {
        // Evitar múltiples llamadas simultáneas - REMOVED to prevent loading stuck on parallel components
        // if (loading && !forceRefresh && isOpLoading('auth-check')) {
        //     return;
        // }

        try {
            setError(null);
            startOperation('auth-check');

            // Si no hay conexión, usar datos en cache si están disponibles
            if (connectionStatus === 'offline') {
                const cachedUser = getCache('current-user');
                if (cachedUser) {
                    console.log('📱 Usando datos en cache (modo offline)');
                    setUser(cachedUser.user);
                    setProfile(cachedUser.profile);
                    setLoading(false);
                    finishOperation('auth-check', true);
                    return;
                }
            }

            // Intentar obtener sesión (más rápido, usa datos en cache)
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();

            // Manejar errores de refresh token
            if (sessionError && (
                sessionError.message?.includes('refresh_token_not_found') ||
                sessionError.message?.includes('Invalid Refresh Token') ||
                sessionError.message?.includes('JWT')
            )) {
                console.log('🔄 Token inválido, cerrando sesión...');
                await handleInvalidToken();
                finishOperation('auth-check', false);
                return;
            }

            if (session?.user) {
                // Verificar si el usuario cambió para evitar re-fetches innecesarios
                if (user?.id !== session.user.id || forceRefresh) {
                    setUser(session.user);

                    // Guardar usuario en cache
                    const userData = { user: session.user, timestamp: Date.now() };
                    setCache('current-user-basic', userData, 600000); // 10 minutos

                    // Obtener perfil en segundo plano
                    const profileData = await fetchProfile(session.user.id, !forceRefresh);

                    // Guardar datos completos en cache
                    if (profileData) {
                        setCache('current-user', {
                            user: session.user,
                            profile: profileData
                        }, 300000); // 5 minutos
                    }
                }
            } else {
                // Si no hay sesión, intentar getUser como fallback
                const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();

                // Caso normal: no hay sesión (no debe tratarse como error)
                if (userError && isAuthSessionMissingError(userError)) {
                    setUser(null);
                    setProfile(null);
                    finishOperation('auth-check', true);
                    return;
                }

                if (userError) {
                    if (userError.message?.includes('JWT') || userError.message?.includes('refresh_token')) {
                        await handleInvalidToken();
                        finishOperation('auth-check', false);
                        return;
                    }
                    throw userError;
                }

                if (currentUser) {
                    setUser(currentUser);
                    await fetchProfile(currentUser.id, !forceRefresh);
                } else {
                    setUser(null);
                    setProfile(null);
                }
            }

            finishOperation('auth-check', true);

        } catch (error: any) {
            // Caso normal: no hay sesión
            if (isAuthSessionMissingError(error)) {
                setUser(null);
                setProfile(null);
                setError(null);
                finishOperation('auth-check', true);
                return;
            }

            console.error('❌ Error en checkUser:', error);
            setError(`Error de autenticación: ${error.message}`);
            finishOperation('auth-check', false);

            // En caso de error, intentar usar datos en cache
            const cachedUser = getCache('current-user');
            if (cachedUser) {
                console.log('📱 Usando datos en cache debido a error');
                setUser(cachedUser.user);
                setProfile(cachedUser.profile);
            }
        } finally {
            setLoading(false);
        }
    }, [startOperation, finishOperation, setCache, getCache, connectionStatus, fetchProfile, handleInvalidToken, user, loading, isOpLoading]);

    const signOut = useCallback(async () => {
        try {
            startOperation('sign-out');

            const { error } = await supabase.auth.signOut();
            if (error) throw error;

            setUser(null);
            setProfile(null);
            setError(null);

            // Limpiar cache
            if (typeof window !== 'undefined') {
                localStorage.removeItem('supabase.auth.token');
                sessionStorage.clear();
            }

            finishOperation('sign-out', true);
            router.push('/login');

        } catch (error: any) {
            console.error('❌ Error al cerrar sesión:', error);
            setError(`Error al cerrar sesión: ${error.message}`);
            finishOperation('sign-out', false);
        }
    }, [startOperation, finishOperation, router]);

    const refreshProfile = useCallback(async () => {
        if (user) {
            await fetchProfile(user.id, false); // Forzar actualización
        }
    }, [user, fetchProfile]);

    const retryAuth = useCallback(async () => {
        setLoading(true);
        setError(null);
        await checkUser(true); // Forzar actualización
    }, [checkUser]);

    useEffect(() => {
        // Verificación inicial
        checkUser();

        // Suscribirse a cambios de estado de autenticación
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event: any, session: any) => {
                console.log('🔄 Estado de auth cambió:', event);

                switch (event) {
                    case 'SIGNED_OUT':
                        setUser(null);
                        setProfile(null);
                        setError(null);
                        break;

                    case 'SIGNED_IN':
                        if (session?.user) {
                            // Solo actualizar si es diferente
                            if (session.user.id !== user?.id) {
                                setUser(session.user);
                                await fetchProfile(session.user.id);
                            }
                        }
                        break;

                    case 'TOKEN_REFRESHED':
                        if (session?.user) {
                            setUser(session.user);
                            // Actualizar cache con nuevo token
                            setCache('current-user-basic', {
                                user: session.user,
                                timestamp: Date.now()
                            }, 600000);
                        }
                        break;

                    case 'USER_UPDATED':
                        if (session?.user) {
                            setUser(session.user);
                        }
                        break;
                }
            }
        );

        return () => {
            subscription.unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return {
        user,
        profile,
        loading,
        error,
        signOut,
        refreshProfile,
        retryAuth
    };
};

// Hook para requerir autenticación con optimizaciones
export const useRequireOptimizedAuth = (allowedRoles?: string[]) => {
    const auth = useOptimizedAuth();
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        if (!auth.loading) {
            if (!auth.user) {
                router.push('/login');
                return;
            }

            if (allowedRoles && auth.profile) {
                const hasPermission = allowedRoles.includes(auth.profile.role);
                if (!hasPermission) {
                    router.push('/unauthorized');
                    return;
                }
            }

            setIsAuthorized(true);
        }
    }, [auth.loading, auth.user, auth.profile, allowedRoles, router]);

    return {
        ...auth,
        isAuthorized
    };
};