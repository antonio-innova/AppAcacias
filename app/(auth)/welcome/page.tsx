'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import Image from 'next/image';
export default function WelcomePage() {
    const router = useRouter();

    const options = [
        {
            id: 'nuevo-ingreso',
            title: 'Nuevo Ingreso',
            subtitle: 'Realiza tu preinscripción',
            icon: '📝',
            featured: true,
            onClick: () => router.push('/register')
        },
        {
            id: 'alumno-regular',
            title: 'Soy Alumno',
            subtitle: 'Ingresa a tu portal',
            icon: '🎓',
            featured: false,
            onClick: () => router.push('/login?type=alumno')
        },
        {
            id: 'personal',
            title: 'Personal',
            subtitle: 'Docentes y admin',
            icon: '💼',
            featured: false,
            onClick: () => router.push('/login?type=personal')
        }
    ];

    return (
        <div className="min-h-screen bg-brand-yellow relative overflow-hidden font-sans">

            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">

                {/* Header / Logo Section */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-3xl shadow-xl mb-6 ring-4 ring-white/10">
                    <Image className="border-8 border-white rounded-xl" src="/iconosd.png" alt="Las Acacias" width={96} height={96} />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                        Las Acacias
                    </h1>
                    <p className="text-white/90 font-medium tracking-wide text-sm uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                        Sistema de Gestión Escolar
                    </p>
                </div>

                {/* Main Card */}
                <Card className="w-full max-w-sm bg-white/90 backdrop-blur-sm shadow-2xl rounded-3xl p-6 md:p-8 border-none ring-1 ring-white/30">
                    <div className="text-center mb-8">
                        <h2 className="text-xl font-bold text-gray-900">¡Hola! 👋</h2>
                        <p className="text-gray-500 text-sm">Selecciona cómo deseas ingresar</p>
                    </div>

                    <div className="space-y-4">
                        {/* Featured Option: Nuevo Ingreso */}
                        {options.filter(o => o.featured).map(option => (
                            <button
                                key={option.id}
                                onClick={option.onClick}
                                className="w-full group relative overflow-hidden bg-brand-black text-white p-1 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-black/20"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-brand-yellow/0 via-brand-yellow/10 to-brand-yellow/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                <div className="relative flex items-center p-4 bg-brand-black rounded-xl border border-white/10">
                                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-2xl mr-4 group-hover:bg-brand-yellow group-hover:text-black transition-colors">
                                        {option.icon}
                                    </div>
                                    <div className="text-left flex-1">
                                        <h3 className="font-bold text-lg leading-tight">{option.title}</h3>
                                        <p className="text-gray-400 text-xs">{option.subtitle}</p>
                                    </div>
                                    <div className="text-brand-yellow group-hover:translate-x-1 transition-transform">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                    </div>
                                </div>
                            </button>
                        ))}

                        {/* Divider */}
                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-100"></div>
                            <span className="flex-shrink-0 mx-4 text-gray-300 text-xs font-semibold uppercase tracking-wider">Ya tengo cuenta</span>
                            <div className="flex-grow border-t border-gray-100"></div>
                        </div>

                        {/* Secondary Options */}
                        <div className="grid gap-3">
                            {options.filter(o => !o.featured).map(option => (
                                <button
                                    key={option.id}
                                    onClick={option.onClick}
                                    className="w-full flex items-center p-4 bg-surface-muted hover:bg-white border border-transparent hover:border-gray-200 rounded-2xl transition-all hover:shadow-md group"
                                >
                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl mr-3 shadow-sm text-gray-700 group-hover:scale-110 transition-transform">
                                        {option.icon}
                                    </div>
                                    <div className="text-left flex-1">
                                        <h3 className="font-bold text-gray-900 text-sm">{option.title}</h3>
                                        <p className="text-gray-500 text-[10px]">{option.subtitle}</p>
                                    </div>
                                    <svg className="w-4 h-4 text-gray-300 group-hover:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <button className="text-xs text-gray-400 hover:text-brand-black transition-colors flex items-center justify-center gap-1 mx-auto">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            ¿Necesitas ayuda?
                        </button>

                        <a
                            href="https://www.colegiolasacaciasvalera.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
                        >
                            🌐 Sitio web Las Acacias
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 3h7v7m0-7L10 14m-4 7h11a2 2 0 002-2V10" />
                            </svg>
                        </a>
                    </div>
                </Card>

                <div className="mt-8 text-white/20 text-[10px] tracking-widest uppercase">
                    &copy; 2026 Las Acacias
                </div>
            </div>
        </div>
    );
}
