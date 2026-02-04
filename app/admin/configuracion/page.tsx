'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ConfiguracionPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-primary hover:text-primary-dark flex items-center gap-2 mb-4 transition-colors"
                    >
                        <span>←</span> Volver al Panel de Admin
                    </button>
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                        ⚙️ Configuración
                    </h1>
                    <p className="text-neutral-700 text-lg">
                        Módulo en construcción
                    </p>
                </div>

                {/* Coming Soon Card */}
                <Card className="p-12 text-center">
                    <div className="max-w-md mx-auto">
                        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                            <span className="text-5xl">🚧</span>
                        </div>
                        <h2 className="text-2xl font-bold text-neutral-900 mb-4">
                            Próximamente
                        </h2>
                        <p className="text-gray-600 mb-8">
                            Este módulo estará disponible pronto. Aquí podrás configurar ajustes del sistema, períodos académicos y parámetros.
                        </p>
                        <Button
                            onClick={() => router.push('/admin')}
                            className="bg-primary hover:bg-primary-dark"
                        >
                            ← Volver al Dashboard
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}

