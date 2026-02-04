// Middleware de optimización de consultas
export class QueryOptimizer {
    private static instance: QueryOptimizer;
    private queryStats: Map<string, { count: number; totalTime: number; avgTime: number; errors: number }> = new Map();
    private slowQueryThreshold = 1000; // 1 segundo

    private constructor() {}

    public static getInstance(): QueryOptimizer {
        if (!QueryOptimizer.instance) {
            QueryOptimizer.instance = new QueryOptimizer();
        }
        return QueryOptimizer.instance;
    }

    // Wrapper para optimizar cualquier consulta
    public async optimizeQuery<T>(
        queryName: string,
        queryFunction: () => Promise<T>,
        options: {
            timeout?: number;
            retries?: number;
            cacheKey?: string;
            logPerformance?: boolean;
        } = {}
    ): Promise<T> {
        const {
            timeout = 30000,
            retries = 2,
            logPerformance = true
        } = options;

        const startTime = Date.now();
        let lastError: any = null;

        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                // Crear timeout promise
                const timeoutPromise = new Promise<never>((_, reject) => {
                    setTimeout(() => reject(new Error(`Query timeout after ${timeout}ms`)), timeout);
                });

                // Ejecutar consulta con timeout
                const result = await Promise.race([
                    queryFunction(),
                    timeoutPromise
                ]);

                const elapsedTime = Date.now() - startTime;

                // Registrar estadísticas
                if (logPerformance) {
                    this.recordQueryStats(queryName, elapsedTime, false);
                    
                    if (elapsedTime > this.slowQueryThreshold) {
                        console.warn(`🐌 [Slow Query] ${queryName}: ${elapsedTime}ms (attempt ${attempt + 1})`);
                    } else {
                        console.log(`⚡ [Fast Query] ${queryName}: ${elapsedTime}ms (attempt ${attempt + 1})`);
                    }
                }

                return result;

            } catch (error: any) {
                lastError = error;
                const elapsedTime = Date.now() - startTime;
                
                if (logPerformance) {
                    this.recordQueryStats(queryName, elapsedTime, true);
                }

                if (attempt < retries) {
                    const delay = Math.min(1000 * Math.pow(2, attempt), 5000); // Exponential backoff
                    console.warn(`⚠️ [Query Retry] ${queryName}: Attempt ${attempt + 1} failed, retrying in ${delay}ms`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    console.error(`❌ [Query Failed] ${queryName}: All ${retries + 1} attempts failed`);
                    throw lastError;
                }
            }
        }

        throw lastError;
    }

    // Optimizador específico para consultas paginadas
    public async optimizePaginatedQuery<T>(
        queryName: string,
        queryFunction: (offset: number, limit: number) => Promise<T[]>,
        options: {
            pageSize?: number;
            maxPages?: number;
            totalCount?: number;
        } = {}
    ): Promise<{ data: T[]; totalPages: number; currentPage: number; hasMore: boolean }> {
        const { pageSize = 50, maxPages = 10, totalCount } = options;

        const startTime = Date.now();
        console.log(`📄 [Paginated Query] ${queryName}: Iniciando consulta paginada`);

        try {
            // Si conocemos el total, calculamos las páginas
            let calculatedTotalPages = totalCount ? Math.ceil(totalCount / pageSize) : maxPages;
            calculatedTotalPages = Math.min(calculatedTotalPages, maxPages);

            const allData: T[] = [];
            let currentPage = 0;
            let hasMore = true;

            while (currentPage < calculatedTotalPages && hasMore) {
                const offset = currentPage * pageSize;
                const pageData = await this.optimizeQuery(
                    `${queryName}_page_${currentPage}`,
                    () => queryFunction(offset, pageSize),
                    { timeout: 15000, retries: 1 }
                );

                allData.push(...pageData);

                // Si la página devuelve menos datos que el límite, no hay más páginas
                if (pageData.length < pageSize) {
                    hasMore = false;
                }

                currentPage++;
            }

            const elapsedTime = Date.now() - startTime;
            console.log(`✅ [Paginated Query Success] ${queryName}: ${allData.length} registros en ${currentPage} páginas (${elapsedTime}ms)`);

            return {
                data: allData,
                totalPages: currentPage,
                currentPage: currentPage - 1,
                hasMore: hasMore && currentPage < maxPages
            };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`❌ [Paginated Query Error] ${queryName}: ${error.message} (${elapsedTime}ms)`);
            throw error;
        }
    }

    // Optimizador para consultas batch
    public async optimizeBatchQuery<T, R>(
        queryName: string,
        items: T[],
        queryFunction: (batch: T[]) => Promise<R[]>,
        options: {
            batchSize?: number;
            concurrency?: number;
            delayBetweenBatches?: number;
        } = {}
    ): Promise<R[]> {
        const { batchSize = 100, concurrency = 3, delayBetweenBatches = 100 } = options;

        const startTime = Date.now();
        console.log(`🔄 [Batch Query] ${queryName}: Procesando ${items.length} elementos en lotes de ${batchSize}`);

        try {
            // Dividir en lotes
            const batches: T[][] = [];
            for (let i = 0; i < items.length; i += batchSize) {
                batches.push(items.slice(i, i + batchSize));
            }

            const allResults: R[] = [];

            // Procesar lotes con concurrencia limitada
            for (let i = 0; i < batches.length; i += concurrency) {
                const currentBatches = batches.slice(i, i + concurrency);
                
                const batchPromises = currentBatches.map((batch, index) =>
                    this.optimizeQuery(
                        `${queryName}_batch_${i + index}`,
                        () => queryFunction(batch),
                        { timeout: 20000, retries: 1 }
                    )
                );

                const batchResults = await Promise.all(batchPromises);
                batchResults.forEach(result => allResults.push(...result));

                // Delay entre grupos de lotes para no sobrecargar
                if (i + concurrency < batches.length && delayBetweenBatches > 0) {
                    await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
                }
            }

            const elapsedTime = Date.now() - startTime;
            console.log(`✅ [Batch Query Success] ${queryName}: ${allResults.length} resultados de ${batches.length} lotes (${elapsedTime}ms)`);

            return allResults;

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`❌ [Batch Query Error] ${queryName}: ${error.message} (${elapsedTime}ms)`);
            throw error;
        }
    }

    // Registrar estadísticas de consultas
    private recordQueryStats(queryName: string, elapsedTime: number, isError: boolean): void {
        const existing = this.queryStats.get(queryName) || {
            count: 0,
            totalTime: 0,
            avgTime: 0,
            errors: 0
        };

        existing.count++;
        existing.totalTime += elapsedTime;
        existing.avgTime = existing.totalTime / existing.count;
        
        if (isError) {
            existing.errors++;
        }

        this.queryStats.set(queryName, existing);
    }

    // Obtener estadísticas de rendimiento
    public getPerformanceStats(): Array<{
        queryName: string;
        count: number;
        avgTime: number;
        totalTime: number;
        errors: number;
        errorRate: number;
    }> {
        const stats: Array<any> = [];
        
        this.queryStats.forEach((stat, queryName) => {
            stats.push({
                queryName,
                count: stat.count,
                avgTime: Math.round(stat.avgTime),
                totalTime: stat.totalTime,
                errors: stat.errors,
                errorRate: stat.count > 0 ? Math.round((stat.errors / stat.count) * 100) : 0
            });
        });

        // Ordenar por tiempo promedio descendente
        return stats.sort((a, b) => b.avgTime - a.avgTime);
    }

    // Obtener consultas lentas
    public getSlowQueries(threshold: number = 1000): Array<any> {
        return this.getPerformanceStats().filter(stat => stat.avgTime > threshold);
    }

    // Limpiar estadísticas
    public clearStats(): void {
        this.queryStats.clear();
        console.log('🗑️ [Query Stats] Estadísticas limpiadas');
    }

    // Configurar umbral de consultas lentas
    public setSlowQueryThreshold(threshold: number): void {
        this.slowQueryThreshold = threshold;
        console.log(`⚙️ [Query Optimizer] Umbral de consultas lentas establecido en ${threshold}ms`);
    }
}

// Exportar instancia singleton
export const queryOptimizer = QueryOptimizer.getInstance();
export default queryOptimizer;
