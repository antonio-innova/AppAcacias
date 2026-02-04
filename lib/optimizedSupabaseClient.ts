import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Cliente optimizado de Supabase con configuraciones de rendimiento
class OptimizedSupabaseClient {
    private static instance: OptimizedSupabaseClient;
    private client: SupabaseClient;
    private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
    private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos por defecto

    private constructor() {
        this.client = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                db: {
                    schema: 'public',
                },
                auth: {
                    autoRefreshToken: true,
                    persistSession: true,
                    detectSessionInUrl: false,
                },
                realtime: {
                    params: {
                        eventsPerSecond: 10,
                    },
                },
                global: {
                    headers: {
                        'x-my-custom-header': 'optimized-client',
                    },
                },
            }
        );
    }

    public static getInstance(): OptimizedSupabaseClient {
        if (!OptimizedSupabaseClient.instance) {
            OptimizedSupabaseClient.instance = new OptimizedSupabaseClient();
        }
        return OptimizedSupabaseClient.instance;
    }

    public getClient(): SupabaseClient {
        return this.client;
    }

    // Método optimizado para consultas con caché
    public async optimizedQuery<T>(
        tableName: string,
        options: {
            select?: string;
            filters?: Array<{ column: string; operator: string; value: any }>;
            orderBy?: { column: string; ascending?: boolean };
            limit?: number;
            offset?: number;
            useCache?: boolean;
            cacheTTL?: number;
        } = {}
    ): Promise<{ data: T[] | null; error: any; fromCache: boolean }> {
        const {
            select = '*',
            filters = [],
            orderBy,
            limit,
            offset,
            useCache = true,
            cacheTTL = this.CACHE_TTL
        } = options;

        // Generar clave de caché
        const cacheKey = this.generateCacheKey(tableName, options);

        // Verificar caché si está habilitado
        if (useCache && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey)!;
            if (Date.now() - cached.timestamp < cached.ttl) {
                console.log(`🚀 [Cache Hit] ${tableName}: ${cacheKey}`);
                return { data: cached.data, error: null, fromCache: true };
            } else {
                this.cache.delete(cacheKey);
            }
        }

        const startTime = Date.now();
        console.log(`🔍 [DB Query] ${tableName}: Iniciando consulta optimizada`);

        try {
            // Construir consulta optimizada
            let query = this.client.from(tableName).select(select);

            // Aplicar filtros
            filters.forEach(filter => {
                switch (filter.operator) {
                    case 'eq':
                        query = query.eq(filter.column, filter.value);
                        break;
                    case 'neq':
                        query = query.neq(filter.column, filter.value);
                        break;
                    case 'gt':
                        query = query.gt(filter.column, filter.value);
                        break;
                    case 'gte':
                        query = query.gte(filter.column, filter.value);
                        break;
                    case 'lt':
                        query = query.lt(filter.column, filter.value);
                        break;
                    case 'lte':
                        query = query.lte(filter.column, filter.value);
                        break;
                    case 'like':
                        query = query.like(filter.column, filter.value);
                        break;
                    case 'ilike':
                        query = query.ilike(filter.column, filter.value);
                        break;
                    case 'in':
                        query = query.in(filter.column, filter.value);
                        break;
                    case 'is':
                        query = query.is(filter.column, filter.value);
                        break;
                }
            });

            // Aplicar ordenamiento
            if (orderBy) {
                query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
            }

            // Aplicar límite y offset para paginación
            if (limit) {
                query = query.limit(limit);
            }
            if (offset) {
                query = query.range(offset, offset + (limit || 50) - 1);
            }

            // Ejecutar consulta
            const { data, error } = await query;

            const elapsedTime = Date.now() - startTime;
            
            if (error) {
                console.error(`❌ [DB Error] ${tableName}: ${error.message} (${elapsedTime}ms)`);
                return { data: null, error, fromCache: false };
            }

            console.log(`✅ [DB Success] ${tableName}: ${data?.length || 0} registros en ${elapsedTime}ms`);

            // Guardar en caché si está habilitado
            if (useCache && data) {
                this.cache.set(cacheKey, {
                    data,
                    timestamp: Date.now(),
                    ttl: cacheTTL
                });
                console.log(`💾 [Cache Set] ${tableName}: ${cacheKey}`);
            }

            return { data: data as T[] | null, error: null, fromCache: false };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`💥 [DB Exception] ${tableName}: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error, fromCache: false };
        }
    }

    // Método optimizado para inserción
    public async optimizedInsert<T>(
        tableName: string,
        data: Partial<T> | Partial<T>[],
        options: {
            select?: string;
            upsert?: boolean;
            onConflict?: string;
            ignoreDuplicates?: boolean;
        } = {}
    ): Promise<{ data: T[] | null; error: any }> {
        const { select, upsert = false, onConflict, ignoreDuplicates = false } = options;

        const startTime = Date.now();
        console.log(`📝 [DB Insert] ${tableName}: Iniciando inserción optimizada`);

        try {
            let query;
            
            if (upsert) {
                // Para upsert, primero aplicamos upsert y luego select
                query = this.client.from(tableName).upsert(data as any, { 
                    onConflict: onConflict,
                    ignoreDuplicates 
                });
            } else {
                // Para insert normal, primero insert y luego select
                query = this.client.from(tableName).insert(data as any);
            }

            if (select) {
                query = query.select(select);
            }

            const { data: result, error } = await query;

            const elapsedTime = Date.now() - startTime;

            if (error) {
                console.error(`❌ [Insert Error] ${tableName}: ${error.message} (${elapsedTime}ms)`);
                return { data: null, error };
            }

            console.log(`✅ [Insert Success] ${tableName}: ${Array.isArray(result) ? result.length : 1} registros en ${elapsedTime}ms`);

            // Limpiar caché relacionado
            this.clearCacheByTable(tableName);

            return { data: result as T[] | null, error: null };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`💥 [Insert Exception] ${tableName}: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error };
        }
    }

    // Método optimizado para actualización
    public async optimizedUpdate<T>(
        tableName: string,
        data: Partial<T>,
        filters: Array<{ column: string; operator: string; value: any }>,
        options: {
            select?: string;
        } = {}
    ): Promise<{ data: T[] | null; error: any }> {
        const { select } = options;

        const startTime = Date.now();
        console.log(`✏️ [DB Update] ${tableName}: Iniciando actualización optimizada`);

        try {
            let query = this.client.from(tableName).update(data as any);

            // Aplicar select primero si está especificado
            if (select) {
                query = query.select(select) as any;
            }

            // Aplicar filtros después
            filters.forEach(filter => {
                switch (filter.operator) {
                    case 'eq':
                        query = query.eq(filter.column, filter.value) as any;
                        break;
                    case 'neq':
                        query = query.neq(filter.column, filter.value) as any;
                        break;
                    // Agregar más operadores según sea necesario
                }
            });

            const { data: result, error } = await query;

            const elapsedTime = Date.now() - startTime;

            if (error) {
                console.error(`❌ [Update Error] ${tableName}: ${error.message} (${elapsedTime}ms)`);
                return { data: null, error };
            }

            const typedResult = result as T[] | null;
            console.log(`✅ [Update Success] ${tableName}: ${Array.isArray(typedResult) ? typedResult.length : 1} registros en ${elapsedTime}ms`);

            // Limpiar caché relacionado
            this.clearCacheByTable(tableName);

            return { data: typedResult, error: null };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`💥 [Update Exception] ${tableName}: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error };
        }
    }

    // Método para consultas complejas con joins
    public async optimizedComplexQuery<T>(
        query: string,
        params: any[] = [],
        options: {
            useCache?: boolean;
            cacheTTL?: number;
        } = {}
    ): Promise<{ data: T[] | null; error: any; fromCache: boolean }> {
        const { useCache = true, cacheTTL = this.CACHE_TTL } = options;

        const cacheKey = `complex_${this.hashString(query + JSON.stringify(params))}`;

        // Verificar caché
        if (useCache && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey)!;
            if (Date.now() - cached.timestamp < cached.ttl) {
                console.log(`🚀 [Cache Hit] Complex Query: ${cacheKey}`);
                return { data: cached.data, error: null, fromCache: true };
            } else {
                this.cache.delete(cacheKey);
            }
        }

        const startTime = Date.now();
        console.log(`🔍 [Complex Query] Iniciando consulta compleja`);

        try {
            const { data, error } = await this.client.rpc('execute_query', {
                query_text: query,
                query_params: params
            });

            const elapsedTime = Date.now() - startTime;

            if (error) {
                console.error(`❌ [Complex Query Error]: ${error.message} (${elapsedTime}ms)`);
                return { data: null, error, fromCache: false };
            }

            console.log(`✅ [Complex Query Success]: ${data?.length || 0} registros en ${elapsedTime}ms`);

            // Guardar en caché
            if (useCache && data) {
                this.cache.set(cacheKey, {
                    data,
                    timestamp: Date.now(),
                    ttl: cacheTTL
                });
            }

            return { data: data as T[] | null, error: null, fromCache: false };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`💥 [Complex Query Exception]: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error, fromCache: false };
        }
    }

    // Utilidades de caché
    private generateCacheKey(tableName: string, options: any): string {
        return `${tableName}_${this.hashString(JSON.stringify(options))}`;
    }

    private hashString(str: string): string {
        let hash = 0;
        if (str.length === 0) return hash.toString();
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(36);
    }

    private clearCacheByTable(tableName: string): void {
        const keysToDelete: string[] = [];
        this.cache.forEach((_, key) => {
            if (key.startsWith(tableName)) {
                keysToDelete.push(key);
            }
        });
        keysToDelete.forEach(key => this.cache.delete(key));
        console.log(`🗑️ [Cache Clear] ${tableName}: ${keysToDelete.length} entradas eliminadas`);
    }

    public clearAllCache(): void {
        this.cache.clear();
        console.log(`🗑️ [Cache Clear] Toda la caché eliminada`);
    }

    public getCacheStats(): { size: number; keys: string[] } {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys())
        };
    }
}

// Exportar instancia singleton
export const optimizedSupabase = OptimizedSupabaseClient.getInstance();
export default optimizedSupabase;