import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { ClientLayout } from "@/components/layout/ClientLayout";

export const metadata: Metadata = {
    title: "Las Acacias",
    description: "Plataforma de Gestión Escolar",
    icons: {
        icon: [
            { url: '/icon.png', sizes: 'any' },
            { url: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' },
            { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        apple: [
            { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
        ],
        shortcut: '/favicon.ico',
    },
    manifest: '/manifest.json',
    appleWebApp: {
        capable: true,
        statusBarStyle: 'default',
        title: 'Las Acacias',
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" className="font-sans">
            <body className="antialiased bg-surface-muted text-neutral-900">
                <ClientLayout>
                <Header />
                {children}
                </ClientLayout>
            </body>
        </html>
    );
}
