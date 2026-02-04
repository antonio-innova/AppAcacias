'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Drawer } from '@/components/layout/Drawer';

export const Header: React.FC = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { user, profile, loading, signOut } = useOptimizedAuth(); // Changed hook usage
    const [showDropdown, setShowDropdown] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    // Don't show header on auth pages
    if (pathname === '/login' || pathname === '/register' || pathname === '/welcome' || pathname === '/renovar-matricula' || pathname === '/pendiente-aprobacion') {
        return null;
    }

    // Render header immediately, only show loading state for user section
    return (
        <>
            {/* Drawer Component */}
            <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

            <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Left Section: Hamburger + Logo */}
                        <div className="flex items-center space-x-3">
                            {/* Hamburger Button */}
                            {!loading && user && (
                                <button
                                    onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-mustard"
                                    aria-label="Abrir menú"
                                >
                                    <svg
                                        className="w-6 h-6 text-gray-700"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M4 6h16M4 12h16M4 18h16"
                                        />
                                    </svg>
                                </button>
                            )}

                            {/* Logo / Brand */}
                            <Link href="/" className="flex items-center space-x-3 group">
                                <Image
                                    src="/logo.png"
                                    alt="Colegio Las Acacias"
                                    width={220}
                                    height={60}
                                    className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
                                    priority
                                />
                            </Link>
                        </div>

                        {/* User Menu */}
                        <div className="flex items-center space-x-4">
                            {loading ? (
                                // Loading state only for user section
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
                                    <div className="hidden sm:block">
                                        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-1"></div>
                                        <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
                                    </div>
                                </div>
                            ) : user ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowDropdown(!showDropdown)}
                                        className="flex items-center space-x-3 focus:outline-none hover:bg-gray-50 rounded-full pl-1 pr-3 py-1 transition-colors border border-transparent hover:border-gray-200"
                                    >
                                        <Avatar
                                            src={profile?.avatar_url}
                                            fallback={profile?.full_name?.[0] || user.email?.[0] || '?'}
                                            size="md"
                                        />
                                        <div className="hidden sm:block text-left">
                                            <p className="text-sm font-bold text-brand-black">
                                                {profile?.full_name || 'Usuario'}
                                            </p>
                                            <p className="text-xs text-brand-red font-medium capitalize">
                                                {profile?.role || 'Sin rol'}
                                            </p>
                                        </div>
                                        <svg
                                            className={`w-4 h-4 text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {/* Dropdown Menu */}
                                    {showDropdown && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-10"
                                                onClick={() => setShowDropdown(false)}
                                            ></div>
                                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                                                <div className="px-4 py-3 border-b border-gray-100">
                                                    <p className="text-sm font-medium text-neutral-900">
                                                        {profile?.full_name || 'Usuario'}
                                                    </p>
                                                    <p className="text-xs text-neutral-700 truncate">
                                                        {user.email}
                                                    </p>
                                                </div>

                                                <Link
                                                    href="/perfil"
                                                    className="block px-4 py-2 text-sm text-neutral-700 hover:bg-surface-muted transition-colors"
                                                    onClick={() => setShowDropdown(false)}
                                                >
                                                    👤 Mi Perfil
                                                </Link>



                                                <div className="border-t border-gray-100 my-1"></div>

                                                <button
                                                    onClick={() => {
                                                        setShowDropdown(false);
                                                        signOut();
                                                    }}
                                                    className="w-full text-left px-4 py-2 text-sm text-accent-red hover:bg-red-50 transition-colors"
                                                >
                                                    🚪 Cerrar Sesión
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center space-x-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => router.push('/login')}
                                    >
                                        Iniciar Sesión
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() => router.push('/register')}
                                    >
                                        Registrarse
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
};
