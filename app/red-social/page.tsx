'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { useRequireAuth } from '@/hooks/useAuth';

export default function RedSocialPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();

    

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Estudiante</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Red Las Acacias
                        </h1>
                    </div>
                    <button
                        onClick={() => router.push('/')}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-md mx-auto p-6 min-h-screen flex flex-col justify-center">
                <div className="mb-12 text-center">
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2">
                        Red Social
                    </h1>
                    <p className="text-xl text-neutral-700">
                        Vista Usuario
                    </p>
                </div>

                {/* Opciones principales */}
                <div className="space-y-4">
                    {/* Red Social */}
                    <Card 
                        className="p-6 hover:shadow-xl transition-all cursor-pointer bg-white"
                        onClick={() => router.push('/red-social/feed')}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-neutral-900 mb-1">
                                    Red Social
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Explora publicaciones y conecta con la comunidad
                                </p>
                            </div>
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </Card>

                    {/* Chat */}
                    <Card 
                        className="p-6 hover:shadow-xl transition-all cursor-pointer bg-white"
                        onClick={() => router.push('/red-social/chat')}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-neutral-900 mb-1">
                                    Chat
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Conversa con tus compañeros
                                </p>
                            </div>
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </Card>

                    {/* Radio */}
                    <Card 
                        className="p-6 hover:shadow-xl transition-all cursor-pointer bg-white"
                        onClick={() => router.push('/red-social/radio')}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-neutral-900 mb-1">
                                    Radio
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Escucha podcasts y la radio escolar
                                </p>
                            </div>
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </Card>

                    {/* Calendario */}
                    <Card 
                        className="p-6 hover:shadow-xl transition-all cursor-pointer bg-white"
                        onClick={() => router.push('/calendario')}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-neutral-900 mb-1">
                                    Calendario
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Ver eventos y actividades escolares
                                </p>
                            </div>
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

