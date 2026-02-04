'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { supabase } from '@/lib/cachedSupabaseClient';
import Image from 'next/image';

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const userType = searchParams?.get('type') || null; // 'alumno' or 'personal'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Load saved email on component mount
    React.useEffect(() => {
        const savedEmail = localStorage.getItem('acacias_saved_email');
        const wasRemembered = localStorage.getItem('acacias_remember_me') === 'true';

        if (savedEmail && wasRemembered) {
            setEmail(savedEmail);
            setRememberMe(true);
        }
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Save or clear the "Remember me" preference
            if (rememberMe) {
                localStorage.setItem('acacias_saved_email', email);
                localStorage.setItem('acacias_remember_me', 'true');
            } else {
                localStorage.removeItem('acacias_saved_email');
                localStorage.removeItem('acacias_remember_me');
            }

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            // Verify the session was created
            const { data: sessionData } = await supabase.auth.getSession();

            if (!sessionData.session) {
                throw new Error('No se pudo establecer la sesión');
            }

            console.log('Login exitoso, verificando estado de renovación...');

            // Verificar si el alumno necesita renovar matrícula o está pendiente de aprobación
            if (userType === 'alumno') {
                try {
                    const { data: userData, error: userError } = await supabase
                        .from('users')
                        .select('role, matricula_renovada, renovacion_aprobada, grado_actual')
                        .eq('id', sessionData.session.user.id)
                        .single();

                    if (userError) throw userError;

                    if (userData) {
                        const necesitaRenovar = !userData.matricula_renovada;
                        const pendienteAprobacion = userData.matricula_renovada === true && userData.renovacion_aprobada !== true;

                        // Si necesita renovar, enviarlo al wizard
                        if (necesitaRenovar) {
                            console.log('Usuario necesita renovar matrícula');
                            setTimeout(() => {
                                window.location.href = '/renovar-matricula';
                            }, 100);
                            return;
                        }

                        // Si renovó pero está pendiente de aprobación, enviarlo a la página de espera
                        if (pendienteAprobacion) {
                            console.log('Renovación pendiente de aprobación');
                            setTimeout(() => {
                                window.location.href = '/pendiente-aprobacion';
                            }, 100);
                            return;
                        }
                    }
                } catch (error) {
                    console.error('Error al verificar renovación:', error);
                    // Continuar con el login normal si hay error
                }
            }

            // Check if there's a saved redirect path
            const redirectPath = localStorage.getItem('acacias_redirect_after_login');
            const targetPath = redirectPath || '/';

            // Clear the saved redirect path
            if (redirectPath) {
                localStorage.removeItem('acacias_redirect_after_login');
            }

            // Use window.location for a full page reload to ensure cookies are set
            // Add a small delay to ensure cookies are written
            setTimeout(() => {
                window.location.href = targetPath;
            }, 100);
        } catch (err: any) {
            const rawMessage = String(err?.message || '');
            const lower = rawMessage.toLowerCase();

            const isInvalidCredentials =
                lower.includes('invalid login credentials') ||
                lower.includes('invalid_credentials') ||
                err?.status === 400;

            // Errores esperados: no spamear consola en dev overlay
            if (isInvalidCredentials) {
                setError('Correo o contraseña incorrectos');
                setLoading(false);
                return;
            }

            if (lower.includes('email not confirmed')) {
                setError('Tu correo aún no está confirmado. Revisa tu email.');
                setLoading(false);
                return;
            }

            console.error('Error en login:', err);
            setError(rawMessage || 'Error al iniciar sesión');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-red-600 to-red-500 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md">
                {/* Botón volver */}
                <button
                    onClick={() => router.push('/welcome')}
                    className="mb-5 inline-flex items-center gap-2 text-white/90 hover:text-white transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span className="text-sm font-semibold">Volver</span>
                </button>

                <Card className="bg-white rounded-[2rem] p-8 shadow-2xl border border-white/20">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-xl mb-4 ring-4 ring-white/10">
                            <Image
                                className="border-8 border-white rounded-xl"
                                src="/iconosd.png"
                                alt="Las Acacias"
                                width={80}
                                height={80}
                                priority
                            />
                        </div>
                        <h1 className="text-3xl font-extrabold text-neutral-900 leading-tight">Log in</h1>
                        <p className="text-sm text-neutral-600 mt-1">
                            {userType === 'personal'
                                ? 'Acceso para docentes y administrativos'
                                : userType === 'alumno'
                                    ? 'Inicia sesión con tus credenciales'
                                    : 'Acceso al sistema'}
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12H8m8 0l-8 0m8 0V8m0 4v4M21 8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2h14a2 2 0 002-2V8z" />
                                    </svg>
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="tu@email.com"
                                    required
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c1.657 0 3-1.343 3-3S13.657 5 12 5 9 6.343 9 8s1.343 3 3 3zm6 10H6a2 2 0 01-2-2v-5a4 4 0 014-4h8a4 4 0 014 4v5a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-neutral-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-500 hover:text-neutral-800"
                                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                        </div>

                        {/* Recordar y Olvidaste */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="w-4 h-4 accent-red-600"
                                />
                                <span className="ml-2 text-sm text-neutral-700">Remember me</span>
                            </label>
                            <button
                                type="button"
                                className="text-sm text-red-600 hover:text-red-700 font-semibold"
                                onClick={() => alert('Funcionalidad próximamente')}
                            >
                                ¿Olvidaste tu contraseña?
                            </button>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                                <span className="text-xl">⚠️</span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-red-800">Error</p>
                                    <p className="text-sm text-red-600 mt-1">{error}</p>
                                </div>
                            </div>
                        )}

                        {/* Botón Login */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl shadow-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {loading ? 'Iniciando...' : 'Log in'}
                        </button>

                        {/* Botón de Registro - Solo para alumnos */}
                        {userType !== 'personal' && (
                            <button
                                type="button"
                                onClick={() => router.push('/register')}
                                className="w-full bg-white border-2 border-red-200 text-red-700 hover:bg-red-50 font-bold py-4 rounded-2xl transition-all transform active:scale-95"
                            >
                                Nuevo Ingreso / Inscripción
                            </button>
                        )}
                    </form>
                </Card>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}
