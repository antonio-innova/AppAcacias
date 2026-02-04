// Sistema de Optimización de Rendimiento y Detección de Problemas de Carga
'use client';

interface LoadingState {
    isLoading: boolean;
    startTime: number;
    timeout?: NodeJS.Timeout;
    retryCount: number;
    maxRetries: number;
}

interface PerformanceConfig {
    maxLoadingTime: number; // Tiempo máximo de carga en ms
    retryDelay: number; // Delay entre reintentos
    maxRetries: number; // Número máximo de reintentos
    enableOfflineMode: boolean; // Habilitar modo offline
    enableCache: boolean; // Habilitar cache
}

class PerformanceOptimizer {
    private static instance: PerformanceOptimizer;
    private loadingStates: Map<string, LoadingState> = new Map();
    private config: PerformanceConfig;
    private connectionStatus: 'online' | 'offline' | 'slow' = 'online';
    private cache: Map<string, any> = new Map();

    constructor(config?: Partial<PerformanceConfig>) {
        this.config = {
            maxLoadingTime: 15000, // 15 segundos
            retryDelay: 2000, // 2 segundos
            maxRetries: 3,
            enableOfflineMode: true,
            enableCache: true,
            ...config
        };

        // Detectar estado de conexión
        this.setupConnectionMonitoring();
    }

    static getInstance(config?: Partial<PerformanceConfig>): PerformanceOptimizer {
        if (!PerformanceOptimizer.instance) {
            PerformanceOptimizer.instance = new PerformanceOptimizer(config);
        }
        return PerformanceOptimizer.instance;
    }

    // Configurar monitoreo de conexión
    private setupConnectionMonitoring() {
        if (typeof window !== 'undefined') {
            // Detectar conexión online/offline
            window.addEventListener('online', () => {
                this.connectionStatus = 'online';
                console.log('🟢 Conexión restaurada');
                this.retryFailedOperations();
            });

            window.addEventListener('offline', () => {
                this.connectionStatus = 'offline';
                console.log('🔴 Conexión perdida - Modo offline activado');
            });

            // Detectar conexión lenta
            if ('connection' in navigator) {
                const connection = (navigator as any).connection;
                if (connection) {
                    const updateConnectionStatus = () => {
                        if (connection.effectiveType === '2g' || connection.effectiveType === 'slow-2g') {
                            this.connectionStatus = 'slow';
                            console.log('🟡 Conexión lenta detectada');
                        } else if (this.connectionStatus === 'slow') {
                            this.connectionStatus = 'online';
                            console.log('🟢 Conexión mejorada');
                        }
                    };

                    connection.addEventListener('change', updateConnectionStatus);
                    updateConnectionStatus();
                }
            }
        }
    }

    // Iniciar seguimiento de carga
    startLoading(operationId: string): void {
        const loadingState: LoadingState = {
            isLoading: true,
            startTime: Date.now(),
            retryCount: 0,
            maxRetries: this.config.maxRetries
        };

        // Configurar timeout
        loadingState.timeout = setTimeout(() => {
            this.handleLoadingTimeout(operationId);
        }, this.config.maxLoadingTime);

        this.loadingStates.set(operationId, loadingState);
        console.log(`⏳ Iniciando operación: ${operationId}`);
    }

    // Finalizar seguimiento de carga
    finishLoading(operationId: string, success: boolean = true): void {
        const loadingState = this.loadingStates.get(operationId);
        if (!loadingState) return;

        const duration = Date.now() - loadingState.startTime;

        if (loadingState.timeout) {
            clearTimeout(loadingState.timeout);
        }

        this.loadingStates.delete(operationId);

        if (success) {
            console.log(`✅ Operación completada: ${operationId} (${duration}ms)`);
        } else {
            console.log(`❌ Operación fallida: ${operationId} (${duration}ms)`);
        }
    }

    // Manejar timeout de carga
    private handleLoadingTimeout(operationId: string): void {
        const loadingState = this.loadingStates.get(operationId);
        if (!loadingState) return;

        console.log(`⏰ Timeout detectado para: ${operationId}`);

        if (loadingState.retryCount < loadingState.maxRetries) {
            loadingState.retryCount++;
            console.log(`🔄 Reintentando operación: ${operationId} (intento ${loadingState.retryCount}/${loadingState.maxRetries})`);

            // Reiniciar timeout
            loadingState.startTime = Date.now();
            loadingState.timeout = setTimeout(() => {
                this.handleLoadingTimeout(operationId);
            }, this.config.maxLoadingTime);

            // Emitir evento de retry
            this.emitRetryEvent(operationId, loadingState.retryCount);
        } else {
            console.log(`💥 Operación falló después de ${loadingState.maxRetries} intentos: ${operationId}`);
            this.emitFailureEvent(operationId);
            this.finishLoading(operationId, false);
        }
    }

    // Reintentar operaciones fallidas cuando se restaura la conexión
    private retryFailedOperations(): void {
        // Lógica para reintentar operaciones que fallaron por problemas de conexión
        console.log('🔄 Reintentando operaciones fallidas...');
    }

    // Emitir evento de reintento
    private emitRetryEvent(operationId: string, retryCount: number): void {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('performance-retry', {
                detail: { operationId, retryCount }
            }));
        }
    }

    // Emitir evento de fallo
    private emitFailureEvent(operationId: string): void {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('performance-failure', {
                detail: { operationId }
            }));
        }
    }

    // Cache de datos
    setCache(key: string, data: any, ttl: number = 300000): void { // 5 minutos por defecto
        if (!this.config.enableCache) return;

        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl
        });
    }

    getCache(key: string): any | null {
        if (!this.config.enableCache) return null;

        const cached = this.cache.get(key);
        if (!cached) return null;

        if (Date.now() - cached.timestamp > cached.ttl) {
            this.cache.delete(key);
            return null;
        }

        return cached.data;
    }

    // Limpiar cache
    clearCache(): void {
        this.cache.clear();
        console.log('🗑️ Cache limpiado');
    }

    // Obtener estado de conexión
    getConnectionStatus(): 'online' | 'offline' | 'slow' {
        return this.connectionStatus;
    }

    // Verificar si una operación está en curso
    isLoading(operationId: string): boolean {
        return this.loadingStates.has(operationId);
    }

    // Obtener estadísticas de rendimiento
    getPerformanceStats(): any {
        return {
            activeOperations: this.loadingStates.size,
            connectionStatus: this.connectionStatus,
            cacheSize: this.cache.size,
            config: this.config
        };
    }
}

// Hook de React para usar el optimizador de rendimiento
import { useState, useEffect, useCallback } from 'react';

export function usePerformanceOptimizer(config?: Partial<PerformanceConfig>) {
    const [optimizer] = useState(() => PerformanceOptimizer.getInstance(config));
    const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline' | 'slow'>('online');
    const [retryCount, setRetryCount] = useState(0);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        const handleRetry = (event: CustomEvent) => {
            // Solo actualizar si el valor es diferente para evitar renders innecesarios
            setRetryCount(prev => prev === event.detail.retryCount ? prev : event.detail.retryCount);
        };

        const handleFailure = (event: CustomEvent) => {
            setHasError(prev => prev === true ? prev : true);
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('performance-retry', handleRetry as EventListener);
            window.addEventListener('performance-failure', handleFailure as EventListener);

            // Actualizar estado de conexión
            const updateConnectionStatus = () => {
                const status = optimizer.getConnectionStatus();
                setConnectionStatus(prev => prev === status ? prev : status);
            };

            // Reducir la frecuencia de polling y usar la misma referencia
            const interval = setInterval(updateConnectionStatus, 2000);

            return () => {
                window.removeEventListener('performance-retry', handleRetry as EventListener);
                window.removeEventListener('performance-failure', handleFailure as EventListener);
                clearInterval(interval);
            };
        }
    }, [optimizer]);

    const startOperation = useCallback((operationId: string) => {
        setHasError(false);
        setRetryCount(0);
        optimizer.startLoading(operationId);
    }, [optimizer]);

    const finishOperation = useCallback((operationId: string, success: boolean = true) => {
        optimizer.finishLoading(operationId, success);
    }, [optimizer]);

    const isLoading = useCallback((operationId: string) => {
        return optimizer.isLoading(operationId);
    }, [optimizer]);

    return {
        optimizer,
        connectionStatus,
        retryCount,
        hasError,
        startOperation,
        finishOperation,
        isLoading,
        setCache: optimizer.setCache.bind(optimizer),
        getCache: optimizer.getCache.bind(optimizer),
        clearCache: optimizer.clearCache.bind(optimizer)
    };
}

export default PerformanceOptimizer;
