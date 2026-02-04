'use client';

import React, { useState, memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { SmartLoadingSpinner } from '@/components/ui/SmartLoadingSpinner';
import { Drawer } from '@/components/layout/Drawer';

// Componente de avatar optimizado
const UserAvatar = memo(({ profile }: { profile: any }) => {
    const getInitials = () => {
        if (profile?.nombres && profile?.apellidos) {
            return `${profile.nombres.charAt(0)}${profile.apellidos.charAt(0)}`.toUpperCase();
        }
        return profile?.email?.charAt(0).toUpperCase() || 'U';
    };

    const getDisplayName = () => {
        if (profile?.nombres && profile?.apellidos) {
            return `${profile.nombres} ${profile.apellidos}`;
        }
        return profile?.full_name || profile?.email || 'Usuario';
    };

    return (
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-mustard rounded-full flex items-center justify-center text-white text-sm font-semibold">
                {getInitials()}
            </div>
            <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-900">{getDisplayName()}</p>
                <p className="text-xs text-gray-500 capitalize">{profile?.role || 'Usuario'}</p>
            </div>
        </div>
    );
});

UserAvatar.displayName = 'UserAvatar';

// Componente de navegación
const Navigation = memo(({ userRole }: { userRole?: string }) => {
    const pathname = usePathname();
    
    const getNavItems = () => {
        const baseItems = [
            { href: '/', label: 'Inicio', icon: '🏠' },
            { href: '/usuarios', label: 'Usuarios', icon: '👥' },
            { href: '/admin/inscripciones', label: 'Inscripciones', icon: '📝' },
            { href: '/admin/entradas-salidas', label: 'Entradas/Salidas', icon: '🚪' },
        ];

        // Filtrar según rol
        if (userRole === 'admin') {
            return baseItems;
        }
        
        return baseItems.filter(item => item.href === '/' || item.href === '/usuarios');
    };

    const isActive = (href: string) => {
        if (href === '/') return pathname === '/';
        return pathname?.startsWith(href);
    };

    return (
        <nav className="hidden md:flex items-center space-x-1">
            {getNavItems().map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={`
                        flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                        ${isActive(item.href)
                            ? 'bg-primary-mustard text-white'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        }
                    `}
                >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                </Link>
            ))}
        </nav>
    );
});

Navigation.displayName = 'Navigation';

// Menú móvil
const MobileMenu = memo(({ 
    isOpen, 
    onClose, 
    userRole, 
    onSignOut 
}: { 
    isOpen: boolean; 
    onClose: () => void; 
    userRole?: string; 
    onSignOut: () => void; 
}) => {
    if (!isOpen) return null;

    return (
        <div className="md:hidden">
            <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px]" onClick={onClose} />
            <div className="fixed top-0 right-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300">
                <div className="p-4">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold">Menú</h3>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                            ✕
                        </button>
                    </div>
                    
                    <nav className="space-y-2">
                        <Link href="/" onClick={onClose} className="block px-3 py-2 rounded-lg hover:bg-gray-100">
                            🏠 Inicio
                        </Link>
                        <Link href="/usuarios" onClick={onClose} className="block px-3 py-2 rounded-lg hover:bg-gray-100">
                            👥 Usuarios
                        </Link>
                        {userRole === 'admin' && (
                            <>
                                <Link href="/admin/inscripciones" onClick={onClose} className="block px-3 py-2 rounded-lg hover:bg-gray-100">
                                    📝 Inscripciones
                                </Link>
                                <Link href="/admin/entradas-salidas" onClick={onClose} className="block px-3 py-2 rounded-lg hover:bg-gray-100">
                                    🚪 Entradas/Salidas
                                </Link>
                            </>
                        )}
                    </nav>

                    <div className="mt-6 pt-6 border-t">
                        <button
                            onClick={() => {
                                onSignOut();
                                onClose();
                            }}
                            className="w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg"
                        >
                            🚪 Cerrar Sesión
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});

MobileMenu.displayName = 'MobileMenu';

// Componente principal del header
export const OptimizedHeader: React.FC = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { user, profile, loading, signOut } = useOptimizedAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    // No mostrar header en páginas de auth
    const authPages = ['/login', '/register', '/welcome', '/renovar-matricula', '/pendiente-aprobacion'];
    if (pathname && authPages.includes(pathname)) {
        return null;
    }

    const handleSignOut = async () => {
        try {
            await signOut();
            router.push('/login');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    return (
        <>
            {/* Drawer Component */}
            <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

            {/* Header */}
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

                            {/* Logo */}
                            <Link href="/" className="flex items-center space-x-2">
                                <Image
                                    src="/logo.png"
                                    alt="Colegio Las Acacias"
                                    width={210}
                                    height={56}
                                    className="h-10 w-auto object-contain"
                                    priority
                                />
                            </Link>
                        </div>

                        {/* Center Section: Navigation */}
                        {!loading && user && (
                            <Navigation userRole={profile?.role} />
                        )}

                        {/* Right Section: User Menu */}
                        <div className="flex items-center space-x-4">
                            {loading ? (
                                <SmartLoadingSpinner />
                            ) : user ? (
                                <>
                                    {/* Desktop User Menu */}
                                    <div className="hidden md:flex items-center space-x-3">
                                        <UserAvatar profile={profile} />
                                        <button
                                            onClick={handleSignOut}
                                            className="px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            Salir
                                        </button>
                                    </div>

                                    {/* Mobile Menu Button */}
                                    <button
                                        onClick={() => setMobileMenuOpen(true)}
                                        className="md:hidden p-2 rounded-lg hover:bg-gray-100"
                                        aria-label="Abrir menú móvil"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                        </svg>
                                    </button>
                                </>
                            ) : (
                                <div className="flex items-center space-x-2">
                                    <Link
                                        href="/login"
                                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                                    >
                                        Iniciar Sesión
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="px-4 py-2 text-sm font-medium text-white bg-primary-mustard rounded-lg hover:bg-opacity-90"
                                    >
                                        Registrarse
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Menú móvil */}
            <MobileMenu
                isOpen={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                userRole={profile?.role}
                onSignOut={handleSignOut}
            />
        </>
    );
};