'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';

// Iconos SVG inline (estilo outline) - sin dependencia externa
const IconHome = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
);
const IconCalendar = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
);
const IconAcademicCap = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>
);
const IconShoppingBag = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
);
const IconClipboardList = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
);
const IconShoppingCart = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
);
const IconCube = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
);
const IconPackage = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
);
const IconDevicePhoneMobile = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
);
const IconRadio = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
);
const IconChatBubble = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
);
const IconCamera = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13v2a2 2 0 01-2 2H7a2 2 0 01-2-2v-2" /></svg>
);
const IconArrowRightOnRectangle = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
);
const IconCurrencyDollar = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const IconCheckCircle = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const IconDocumentText = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
);
const IconUserGroup = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
);
const IconCog = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);

interface MenuItem {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
    roles: string[];
}

interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

// Definición completa de opciones del menú según la imagen de referencia
// Definición de grupos de menú
interface MenuGroup {
    title: string;
    items: MenuItem[];
}

// Definición completa de opciones del menú agrupadas
const menuGroups: MenuGroup[] = [
    {
        title: 'Principal',
        items: [
            { label: 'Inicio', icon: IconHome, href: '/', roles: ['all'] },
            { label: 'Calendario', icon: IconCalendar, href: '/calendario', roles: ['all'] },
        ]
    },
    {
        title: 'Académico',
        items: [
            { label: 'Notas', icon: IconAcademicCap, href: '/notas', roles: ['admin', 'alumno', 'padre', 'profesor', 'coordinador'] },
        ]
    },
    {
        title: 'Servicios',
        items: [
            { label: 'Cafetín', icon: IconShoppingBag, href: '/cafetin', roles: ['admin', 'alumno', 'padre', 'profesor', 'coordinador'] },
            { label: 'Mis Pedidos Cafetín', icon: IconClipboardList, href: '/cafetin/mis-pedidos', roles: ['admin', 'alumno', 'padre', 'profesor', 'coordinador'] },
            { label: 'Compra de Bienes', icon: IconShoppingCart, href: '/compra-bienes', roles: ['admin', 'alumno', 'padre', 'profesor', 'coordinador'] },
            { label: 'Mis Pedidos Bienes', icon: IconPackage, href: '/compra-bienes/mis-pedidos', roles: ['admin', 'alumno', 'padre', 'profesor', 'coordinador'] },
        ]
    },
    {
        title: 'Comunidad',
        items: [
            { label: 'Red Social', icon: IconDevicePhoneMobile, href: '/red-social', roles: ['all'] },
            { label: 'Radio', icon: IconRadio, href: '/red-social/radio', roles: ['admin', 'alumno', 'profesor', 'coordinador'] },
            { label: 'Chat', icon: IconChatBubble, href: '/red-social/chat', roles: ['admin', 'alumno', 'profesor', 'coordinador'] },
        ]
    },
    {
        title: 'Seguridad',
        items: [
            { label: 'Escáner Entrada/Salida', icon: IconCamera, href: '/entrada-salida/escaner', roles: ['admin', 'alumno', 'coordinador'] },
            { label: 'Entrada y Salida', icon: IconArrowRightOnRectangle, href: '/admin/entradas-salidas', roles: ['admin', 'alumno', 'coordinador'] },
        ]
    },
    {
        title: 'Administración',
        items: [
            { label: 'Cobranza', icon: IconCurrencyDollar, href: '/cobranza', roles: ['admin', 'personal_cobranza', 'coordinador'] },
            { label: 'Gestor de Cobros', icon: IconCheckCircle, href: '/cobranza/admin', roles: ['admin', 'personal_cobranza'] },
            { label: 'Inscripciones', icon: IconDocumentText, href: '/admin/inscripciones', roles: ['admin', 'personal_cobranza', 'coordinador'] },
            { label: 'Gestión de Alumnos', icon: IconUserGroup, href: '/admin/inscripciones-modulo/alumnos', roles: ['admin', 'coordinador'] },
            { label: 'Gestión de Docentes', icon: IconAcademicCap, href: '/admin/personal', roles: ['admin', 'coordinador'] },
            { label: 'Gestor - Cafetín', icon: IconCog, href: '/cafetin/admin/inventario', roles: ['admin', 'personal_cafetin', 'coordinador'] },
            { label: 'Pedidos - Cafetín', icon: IconClipboardList, href: '/cafetin/admin/pedidos', roles: ['admin', 'personal_cafetin', 'coordinador'] },
            { label: 'Gestor - Bienes', icon: IconCube, href: '/compra-bienes/admin/inventario', roles: ['admin', 'coordinador'] },
            { label: 'Pedidos - Bienes', icon: IconPackage, href: '/compra-bienes/admin/pedidos', roles: ['admin', 'coordinador'] },
            { label: 'Gestión de Entradas', icon: IconArrowRightOnRectangle, href: '/admin/entradas-salidas', roles: ['admin', 'coordinador'] },
        ]
    }
];

export const Drawer: React.FC<DrawerProps> = ({ isOpen, onClose }) => {
    const pathname = usePathname();
    const { profile, loading } = useOptimizedAuth();

    // Crear la lista plana para uso interno si se requiere, pero renderizaremos por grupos
    // Filtrar grupos vacíos según roles
    const getFilteredGroups = (): MenuGroup[] => {
        if (loading || !profile) {
            return [];
        }

        const userRole = profile.role || '';

        return menuGroups.map(group => {
            const filteredItems = group.items.filter(item => {
                if (item.roles.includes('all')) return true;
                return item.roles.includes(userRole);
            });
            return { ...group, items: filteredItems };
        }).filter(group => group.items.length > 0);
    };

    const filteredGroups = getFilteredGroups();

    // Verificar si una ruta está activa
    const isActive = (href: string): boolean => {
        if (href === '/') {
            return pathname === '/';
        }
        return pathname?.startsWith(href) || false;
    };

    return (
        <>
            {/* Overlay oscuro (solo visible cuando está abierto) */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40 transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
            <aside
                className={`
                    fixed top-0 left-0 h-full w-72 bg-white shadow-2xl z-50
                    transform transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                    flex flex-col
                `}
            >
                {/* Header del Drawer */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                        <Image
                            src="/logo.png"
                            alt="Colegio Las Acacias"
                            width={200}
                            height={52}
                            className="h-10 w-auto object-contain"
                            priority
                        />
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-brand-red"
                        aria-label="Cerrar menú"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Información del Usuario */}
                {profile && (
                    <div className="p-6 border-b border-gray-100 bg-surface-muted">
                        <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-brand-yellow flex items-center justify-center text-brand-black font-bold">
                                {profile?.full_name?.[0] || 'U'}
                            </div>
                            <div className="flex flex-col">
                                <p className="text-sm font-bold text-brand-black truncate">
                                    {profile.nombres && profile.apellidos
                                        ? `${profile.nombres} ${profile.apellidos}`
                                        : profile.full_name || profile.email || 'Usuario'
                                    }
                                </p>
                                <p className="text-xs text-brand-red font-medium capitalize">
                                    {profile.role || 'Sin rol'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Lista de Opciones del Menú */}
                <nav className="flex-1 overflow-y-auto py-4">
                    {loading ? (
                        <div className="flex items-center justify-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
                        </div>
                    ) : filteredGroups.length > 0 ? (
                        <div className="space-y-6 px-3">
                            {filteredGroups.map((group) => (
                                <div key={group.title}>
                                    <h3 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                        {group.title}
                                    </h3>
                                    <ul className="space-y-1">
                                        {group.items.map((item) => {
                                            const active = isActive(item.href);
                                            const Icon = item.icon;
                                            return (
                                                <li key={`${item.href}-${item.label}`}>
                                                    <Link
                                                        href={item.href}
                                                        onClick={onClose}
                                                        className={`
                                                            flex items-center space-x-3 px-4 py-3 rounded-xl
                                                            transition-all duration-200 group
                                                            ${active
                                                                ? 'bg-gradient-to-r from-brand-yellow to-brand-orange text-brand-black shadow-md font-bold'
                                                                : 'text-brand-black hover:bg-surface-muted hover:text-brand-orange'
                                                            }
                                                        `}
                                                    >
                                                        <Icon className="w-5 h-5 shrink-0" />
                                                        <span className={`text-sm font-medium ${active ? 'font-semibold' : ''}`}>
                                                            {item.label}
                                                        </span>
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                            <p className="text-sm">No hay opciones disponibles</p>
                        </div>
                    )}
                </nav>

                {/* Footer del Drawer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <p className="text-xs text-gray-500 text-center">
                        Sistema de Gestión Escolar
                    </p>
                    <p className="text-xs text-gray-400 text-center">
                        v1.0.0
                    </p>
                </div>
            </aside>
        </>
    );
};