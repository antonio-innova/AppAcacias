import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/cachedSupabaseClient';
import type { User } from '@supabase/supabase-js';

interface Profile {
    id: string;
    email: string | null;
    full_name: string | null;
    role: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
    // Campos adicionales del sistema
    cedula?: string | null;
    nombres?: string | null;
    apellidos?: string | null;
}

interface UseAuthReturn {
    user: User | null;
    profile: Profile | null;
    loading: boolean;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
}

function isAuthSessionMissingError(error: any) {
    const message = String(error?.message || '');
    const name = String(error?.name || '');
    return name === 'AuthSessionMissingError' || message.includes('Auth session missing');
}

export const useAuth = (): UseAuthReturn => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                // Si no encuentra el perfil, no es un error crítico
                // El perfil puede no existir aún (se crea automáticamente con el trigger)
                if (error.code === 'PGRST116') {
                    console.log('Profile not found, will be created automatically');
                    setProfile(null);
                    return;
                }
                console.error('Error fetching profile from profiles table:', error);
                throw error;
            }

            console.log('Profile loaded successfully:', data);
            setProfile(data as any);
        } catch (error: any) {
            console.error('Error fetching profile:', error);
            // No establecer profile a null si es solo que no existe aún
            if (error?.code !== 'PGRST116') {
                setProfile(null);
            }
        }
    };

    const handleInvalidToken = useCallback(async () => {
        try {
            // Limpiar estado local
            setUser(null);
            setProfile(null);

            // Intentar cerrar sesión (puede fallar si el token ya es inválido)
            try {
                await supabase.auth.signOut();
            } catch (signOutError) {
                // Ignorar errores al cerrar sesión si el token ya es inválido
                console.log('Error during sign out (expected if token is invalid):', signOutError);
            }

            // Limpiar cookies manualmente
            if (typeof document !== 'undefined') {
                document.cookie.split(";").forEach((c) => {
                    const cookieName = c.trim().split("=")[0];
                    if (cookieName.includes('supabase') || cookieName.includes('sb-')) {
                        document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
                    }
                });
            }

            // Redirigir al login
            router.push('/login');
        } catch (error) {
            console.error('Error handling invalid token:', error);
            // Forzar redirección incluso si hay error
            router.push('/login');
        }
    }, [router]);

    const checkUser = async () => {
        try {
            // First, try to get session (faster, uses cached data)
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();

            // Si hay error de refresh token, limpiar sesión
            if (sessionError && (
                sessionError.message?.includes('refresh_token_not_found') ||
                sessionError.message?.includes('Invalid Refresh Token') ||
                sessionError.message?.includes('JWT')
            )) {
                console.log('Refresh token invalid, signing out...');
                await handleInvalidToken();
                return;
            }

            if (session?.user) {
                setUser(session.user);
                // Fetch profile in background, don't block
                fetchProfile(session.user.id).catch(err => {
                    console.error('Error fetching profile:', err);
                });
            } else {
                // If no session, try getUser as fallback
                const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();

                // Caso normal: no hay sesión (no debe tratarse como error)
                if (userError && isAuthSessionMissingError(userError)) {
                    setUser(null);
                    setProfile(null);
                    return;
                }

                // Si hay error de refresh token, limpiar sesión
                if (userError && (
                    userError.message?.includes('refresh_token_not_found') ||
                    userError.message?.includes('Invalid Refresh Token') ||
                    userError.message?.includes('JWT')
                )) {
                    console.log('Refresh token invalid, signing out...');
                    await handleInvalidToken();
                    return;
                }

                if (currentUser) {
                    setUser(currentUser);
                    fetchProfile(currentUser.id).catch(err => {
                        console.error('Error fetching profile:', err);
                    });
                } else {
                    setUser(null);
                    setProfile(null);
                }
            }
        } catch (error: any) {
            // Caso normal: no hay sesión
            if (isAuthSessionMissingError(error)) {
                setUser(null);
                setProfile(null);
                return;
            }

            console.error('Error checking user:', error);

            // Si es un error de refresh token, limpiar sesión
            if (error?.message?.includes('refresh_token_not_found') ||
                error?.message?.includes('Invalid Refresh Token') ||
                error?.code === 'refresh_token_not_found') {
                console.log('Refresh token invalid, signing out...');
                await handleInvalidToken();
                return;
            }

            setUser(null);
            setProfile(null);
        } finally {
            setLoading(false);
        }
    };

    const signOut = async () => {
        try {
            // Intentar cerrar sesión en Supabase
            await supabase.auth.signOut();
        } catch (error) {
            console.error('Error signing out (Supabase):', error);
        }

        try {
            // Limpiar estado local
            setUser(null);
            setProfile(null);

            // Borrar cookies de Supabase (sb-* / supabase)
            if (typeof document !== 'undefined') {
                document.cookie.split(';').forEach((c) => {
                    const name = c.trim().split('=')[0];
                    if (name.toLowerCase().includes('supabase') || name.toLowerCase().startsWith('sb-')) {
                        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax`;
                    }
                });
            }

            // Borrar posibles sesiones en localStorage
            if (typeof localStorage !== 'undefined') {
                Object.keys(localStorage).forEach((key) => {
                    if (key.toLowerCase().includes('supabase') || key.toLowerCase().startsWith('sb-')) {
                        localStorage.removeItem(key);
                    }
                });
            }

            // Redirigir a welcome
            router.push('/welcome');
        } catch (error) {
            console.error('Error cleaning up after sign out:', error);
            router.push('/welcome');
        }
    };

    const refreshProfile = async () => {
        if (user) {
            await fetchProfile(user.id);
        }
    };

    useEffect(() => {
        checkUser();

        // Subscribe to auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event: any, session: any) => {
                console.log('Auth state changed:', event);

                if (event === 'SIGNED_OUT') {
                    setUser(null);
                    setProfile(null);
                } else if (event === 'SIGNED_IN' && session?.user) {
                    setUser(session.user);
                    await fetchProfile(session.user.id);
                } else if (event === 'TOKEN_REFRESHED' && session?.user) {
                    setUser(session.user);
                } else if (event === 'USER_UPDATED') {
                    // Manejar actualizaciones de usuario
                    if (session?.user) {
                        setUser(session.user);
                    }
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
        signOut,
        refreshProfile,
    };
};

// Hook to require authentication on a page
export const useRequireAuth = (allowedRoles?: string[]) => {
    const { user, profile, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            // Save the current path to redirect back after login
            const currentPath = window.location.pathname;
            if (currentPath !== '/login') {
                localStorage.setItem('acacias_redirect_after_login', currentPath);
            }
            router.push('/login');
        }

        if (!loading && user && profile && allowedRoles && allowedRoles.length > 0) {
            if (!allowedRoles.includes(profile.role || '')) {
                router.push('/'); // Redirect to home if role not allowed
            }
        }
    }, [user, profile, loading, allowedRoles, router]);

    return { user, profile, loading };
};


