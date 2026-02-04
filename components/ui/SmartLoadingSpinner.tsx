'use client';

import React, { useState, useEffect } from 'react';
import { usePerformanceOptimizer } from '@/lib/performanceOptimizer';

interface SmartLoadingSpinnerProps {
    fullScreen?: boolean;
    text?: string;
    operationId?: string;
    onRetry?: () => void;
    onCancel?: () => void;
    showConnectionStatus?: boolean;
}

export function SmartLoadingSpinner({ 
    fullScreen = false, 
    text = "Cargando...", 
    operationId = 'default',
    onRetry,
    onCancel,
    showConnectionStatus = true
}: SmartLoadingSpinnerProps) {
    const { connectionStatus, retryCount, hasError, startOperation, finishOperation } = usePerformanceOptimizer();
    const [loadingTime, setLoadingTime] = useState(0);
    const [showRetryButton, setShowRetryButton] = useState(false);

    useEffect(() => {
        startOperation(operationId);
        
        const startTime = Date.now();
        const timer = setInterval(() => {
            setLoadingTime(Date.now() - startTime);
        }, 1000);

        // Mostrar botón de reintento después de 10 segundos
        const retryTimer = setTimeout(() => {
            setShowRetryButton(true);
        }, 10000);

        return () => {
            clearInterval(timer);
            clearTimeout(retryTimer);
            finishOperation(operationId);
        };
    }, [operationId, startOperation, finishOperation]);

    const getConnectionStatusColor = () => {
        switch (connectionStatus) {
            case 'online': return 'text-green-600';
            case 'slow': return 'text-yellow-600';
            case 'offline': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };

    const getConnectionStatusText = () => {
        switch (connectionStatus) {
            case 'online': return 'Conexión estable';
            case 'slow': return 'Conexión lenta';
            case 'offline': return 'Sin conexión';
            default: return 'Verificando conexión...';
        }
    };

    const formatTime = (ms: number) => {
        const seconds = Math.floor(ms / 1000);
        return `${seconds}s`;
    };

    const handleRetry = () => {
        if (onRetry) {
            onRetry();
        } else {
            window.location.reload();
        }
    };

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        } else {
            window.history.back();
        }
    };

    const containerClasses = fullScreen 
        ? "fixed inset-0 bg-white bg-opacity-90 backdrop-blur-sm z-50 flex items-center justify-center"
        : "flex items-center justify-center p-8";

    return (
        <div className={containerClasses}>
            <div className="text-center max-w-md mx-auto">
                {/* Spinner Principal */}
                <div className="relative mb-6">
                    {/* Spinner animado */}
                    <div className="w-16 h-16 mx-auto">
                        <div className="w-full h-full border-4 border-gray-200 border-t-primary-mustard rounded-full animate-spin"></div>
                    </div>
                    
                    {/* Indicador de progreso circular */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 border-2 border-transparent border-t-primary-mustard/30 rounded-full animate-pulse"></div>
                    </div>
                </div>

                {/* Texto principal */}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {hasError ? '⚠️ Problema de conexión' : text}
                </h3>

                {/* Estado de conexión */}
                {showConnectionStatus && (
                    <div className={`text-sm mb-4 ${getConnectionStatusColor()}`}>
                        <div className="flex items-center justify-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                                connectionStatus === 'online' ? 'bg-green-500' :
                                connectionStatus === 'slow' ? 'bg-yellow-500 animate-pulse' :
                                'bg-red-500 animate-ping'
                            }`}></div>
                            {getConnectionStatusText()}
                        </div>
                    </div>
                )}

                {/* Tiempo de carga */}
                <p className="text-sm text-gray-600 mb-4">
                    Tiempo: {formatTime(loadingTime)}
                    {retryCount > 0 && (
                        <span className="ml-2 text-orange-600">
                            (Intento {retryCount + 1})
                        </span>
                    )}
                </p>

                {/* Mensaje de error o información adicional */}
                {hasError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                        <p className="text-sm text-red-700">
                            La aplicación está tardando más de lo esperado. 
                            Esto puede deberse a una conexión lenta o problemas del servidor.
                        </p>
                    </div>
                )}

                {connectionStatus === 'offline' && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                        <p className="text-sm text-orange-700">
                            Sin conexión a internet. Verifica tu conexión y vuelve a intentar.
                        </p>
                    </div>
                )}

                {connectionStatus === 'slow' && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                        <p className="text-sm text-yellow-700">
                            Conexión lenta detectada. La carga puede tomar más tiempo.
                        </p>
                    </div>
                )}

                {/* Botones de acción */}
                {(showRetryButton || hasError || connectionStatus === 'offline') && (
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={handleRetry}
                            className="px-4 py-2 bg-primary-mustard text-white rounded-lg hover:bg-primary-mustard/90 transition-colors text-sm font-medium"
                        >
                            🔄 Reintentar
                        </button>
                        
                        <button
                            onClick={handleCancel}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                        >
                            ← Volver
                        </button>
                    </div>
                )}

                {/* Consejos para el usuario */}
                {loadingTime > 15000 && !hasError && (
                    <div className="mt-6 text-xs text-gray-500 space-y-1">
                        <p>💡 <strong>Consejos:</strong></p>
                        <p>• Verifica tu conexión a internet</p>
                        <p>• Cierra otras aplicaciones que usen internet</p>
                        <p>• Intenta conectarte a una red WiFi más rápida</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// Componente de carga específico para autenticación
export function AuthLoadingSpinner() {
    return (
        <SmartLoadingSpinner
            fullScreen={true}
            text="Verificando autenticación..."
            operationId="auth-check"
            showConnectionStatus={true}
        />
    );
}

// Componente de carga para páginas
export function PageLoadingSpinner({ pageName }: { pageName: string }) {
    return (
        <SmartLoadingSpinner
            fullScreen={true}
            text={`Cargando ${pageName}...`}
            operationId={`page-${pageName.toLowerCase()}`}
            showConnectionStatus={true}
        />
    );
}
