import { optimizedSupabase } from './optimizedSupabaseClient';
import { optimizedMongo } from './optimizedMongoClient';
import { queryOptimizer } from './queryOptimizer';

// Cliente universal que maneja tanto Supabase como MongoDB de forma optimizada
export class UniversalDbClient {
    private static instance: UniversalDbClient;

    private constructor() {}

    public static getInstance(): UniversalDbClient {
        if (!UniversalDbClient.instance) {
            UniversalDbClient.instance = new UniversalDbClient();
        }
        return UniversalDbClient.instance;
    }

    // Método universal para consultas SELECT/FIND
    public async query<T>(
        source: 'supabase' | 'mongodb',
        tableName: string,
        options: {
            // Filtros universales
            filters?: Array<{ field: string; operator: string; value: any }>;
            select?: string | string[] | any; // Para Supabase: string, Para MongoDB: projection object
            orderBy?: { field: string; ascending?: boolean };
            limit?: number;
            offset?: number;
            
            // Opciones de caché
            useCache?: boolean;
            cacheTTL?: number;
            
            // Opciones de optimización
            timeout?: number;
            retries?: number;
            
            // MongoDB específico
            mongoFilter?: any;
            mongoProjection?: any;
            mongoSort?: any;
        } = {}
    ): Promise<{ data: T[] | null; error: any; fromCache: boolean; source: string }> {
        const queryName = `${source}_${tableName}_query`;
        
        return await queryOptimizer.optimizeQuery(
            queryName,
            async () => {
                if (source === 'supabase') {
                    return await this.querySupabase<T>(tableName, options);
                } else {
                    return await this.queryMongoDB<T>(tableName, options);
                }
            },
            {
                timeout: options.timeout || 30000,
                retries: options.retries || 2
            }
        );
    }

    // Método universal para buscar un solo documento/registro
    public async findOne<T>(
        source: 'supabase' | 'mongodb',
        tableName: string,
        options: {
            filters?: Array<{ field: string; operator: string; value: any }>;
            select?: string | string[] | any;
            useCache?: boolean;
            cacheTTL?: number;
            mongoFilter?: any;
            mongoProjection?: any;
        } = {}
    ): Promise<{ data: T | null; error: any; fromCache: boolean; source: string }> {
        const queryName = `${source}_${tableName}_findOne`;
        
        return await queryOptimizer.optimizeQuery(
            queryName,
            async () => {
                if (source === 'supabase') {
                    const result = await this.querySupabase<T>(tableName, { ...options, limit: 1 });
                    return {
                        ...result,
                        data: result.data && result.data.length > 0 ? result.data[0] : null
                    };
                } else {
                    return await optimizedMongo.optimizedFindOne<T>(
                        tableName,
                        options.mongoFilter || this.convertFiltersToMongo(options.filters || []),
                        {
                            projection: options.mongoProjection || this.convertSelectToMongo(options.select),
                            useCache: options.useCache,
                            cacheTTL: options.cacheTTL
                        }
                    ).then(result => ({ ...result, source: 'mongodb' }));
                }
            }
        );
    }

    // Método universal para inserción
    public async insert<T>(
        source: 'supabase' | 'mongodb',
        tableName: string,
        data: Partial<T> | Partial<T>[],
        options: {
            select?: string | string[];
            upsert?: boolean;
            onConflict?: string;
        } = {}
    ): Promise<{ data: T[] | null; error: any; source: string }> {
        const queryName = `${source}_${tableName}_insert`;
        
        return await queryOptimizer.optimizeQuery(
            queryName,
            async () => {
                if (source === 'supabase') {
                    // Convertir select a string si es un array (para Supabase solo acepta string)
                    const supabaseOptions = {
                        ...options,
                        select: Array.isArray(options.select) ? options.select.join(', ') : options.select
                    };
                    const result = await optimizedSupabase.optimizedInsert<T>(tableName, data, supabaseOptions);
                    return { ...result, source: 'supabase' };
                } else {
                    // Para MongoDB, usar insertMany o insertOne
                    const db = await optimizedMongo.getDatabase();
                    const collection = db.collection(tableName);
                    
                    const startTime = Date.now();
                    try {
                        let result;
                        if (Array.isArray(data)) {
                            result = await collection.insertMany(data as any[]);
                            const insertedData = await collection.find({ 
                                _id: { $in: Object.values(result.insertedIds) } 
                            }).toArray();
                            return { data: insertedData as T[], error: null, source: 'mongodb' };
                        } else {
                            result = await collection.insertOne(data as any);
                            const insertedData = await collection.findOne({ _id: result.insertedId });
                            return { data: insertedData ? [insertedData as T] : null, error: null, source: 'mongodb' };
                        }
                    } catch (error) {
                        console.error(`❌ [MongoDB Insert] ${tableName}:`, error);
                        return { data: null, error, source: 'mongodb' };
                    }
                }
            }
        );
    }

    // Método universal para actualización
    public async update<T>(
        source: 'supabase' | 'mongodb',
        tableName: string,
        data: Partial<T>,
        filters: Array<{ field: string; operator: string; value: any }>,
        options: {
            select?: string | string[];
        } = {}
    ): Promise<{ data: T[] | null; error: any; source: string }> {
        const queryName = `${source}_${tableName}_update`;
        
        return await queryOptimizer.optimizeQuery(
            queryName,
            async () => {
                if (source === 'supabase') {
                    // Convertir select a string si es un array (para Supabase solo acepta string)
                    const supabaseOptions = {
                        ...options,
                        select: Array.isArray(options.select) ? options.select.join(', ') : options.select
                    };
                    const supabaseFilters = filters.map(f => ({ column: f.field, operator: f.operator, value: f.value }));
                    const result = await optimizedSupabase.optimizedUpdate<T>(tableName, data, supabaseFilters, supabaseOptions);
                    return { ...result, source: 'supabase' };
                } else {
                    const db = await optimizedMongo.getDatabase();
                    const collection = db.collection(tableName);
                    
                    try {
                        const mongoFilter = this.convertFiltersToMongo(filters);
                        const result = await collection.updateMany(mongoFilter, { $set: data });
                        
                        if (result.modifiedCount > 0) {
                            const updatedData = await collection.find(mongoFilter).toArray();
                            return { data: updatedData as T[], error: null, source: 'mongodb' };
                        } else {
                            return { data: [], error: null, source: 'mongodb' };
                        }
                    } catch (error) {
                        console.error(`❌ [MongoDB Update] ${tableName}:`, error);
                        return { data: null, error, source: 'mongodb' };
                    }
                }
            }
        );
    }

    // Método universal para eliminación
    public async delete(
        source: 'supabase' | 'mongodb',
        tableName: string,
        filters: Array<{ field: string; operator: string; value: any }>
    ): Promise<{ count: number; error: any; source: string }> {
        const queryName = `${source}_${tableName}_delete`;
        
        return await queryOptimizer.optimizeQuery(
            queryName,
            async () => {
                if (source === 'supabase') {
                    const client = optimizedSupabase.getClient();
                    let query = client.from(tableName).delete();
                    
                    filters.forEach(filter => {
                        switch (filter.operator) {
                            case 'eq':
                                query = query.eq(filter.field, filter.value);
                                break;
                            case 'neq':
                                query = query.neq(filter.field, filter.value);
                                break;
                            // Agregar más operadores según sea necesario
                        }
                    });
                    
                    const { data, error } = await query;
                    const typedData = data as any[] | null;
                    return { count: typedData?.length || 0, error, source: 'supabase' };
                } else {
                    const db = await optimizedMongo.getDatabase();
                    const collection = db.collection(tableName);
                    
                    try {
                        const mongoFilter = this.convertFiltersToMongo(filters);
                        const result = await collection.deleteMany(mongoFilter);
                        return { count: result.deletedCount, error: null, source: 'mongodb' };
                    } catch (error) {
                        console.error(`❌ [MongoDB Delete] ${tableName}:`, error);
                        return { count: 0, error, source: 'mongodb' };
                    }
                }
            }
        );
    }

    // Método para consultas complejas/agregaciones
    public async complexQuery<T>(
        source: 'supabase' | 'mongodb',
        query: string | any[], // SQL para Supabase, Pipeline para MongoDB
        params: any[] = [],
        options: {
            useCache?: boolean;
            cacheTTL?: number;
        } = {}
    ): Promise<{ data: T[] | null; error: any; fromCache: boolean; source: string }> {
        const queryName = `${source}_complex_query`;
        
        return await queryOptimizer.optimizeQuery(
            queryName,
            async () => {
                if (source === 'supabase') {
                    const result = await optimizedSupabase.optimizedComplexQuery<T>(query as string, params, options);
                    return { ...result, source: 'supabase' };
                } else {
                    // Para MongoDB, asumir que es un pipeline de agregación
                    const result = await optimizedMongo.optimizedAggregate<T>('', query as any[], options);
                    return { ...result, source: 'mongodb' };
                }
            }
        );
    }

    // Métodos privados para conversión de filtros
    private async querySupabase<T>(tableName: string, options: any): Promise<{ data: T[] | null; error: any; fromCache: boolean; source: string }> {
        const supabaseFilters = (options.filters || []).map((f: any) => ({
            column: f.field,
            operator: f.operator,
            value: f.value
        }));

        const result = await optimizedSupabase.optimizedQuery<T>(tableName, {
            select: typeof options.select === 'string' ? options.select : options.select?.join(',') || '*',
            filters: supabaseFilters,
            orderBy: options.orderBy ? { column: options.orderBy.field, ascending: options.orderBy.ascending } : undefined,
            limit: options.limit,
            offset: options.offset,
            useCache: options.useCache,
            cacheTTL: options.cacheTTL
        });

        return { ...result, source: 'supabase' };
    }

    private async queryMongoDB<T>(tableName: string, options: any): Promise<{ data: T[] | null; error: any; fromCache: boolean; source: string }> {
        const result = await optimizedMongo.optimizedFind<T>(tableName, 
            options.mongoFilter || this.convertFiltersToMongo(options.filters || []),
            {
                projection: options.mongoProjection || this.convertSelectToMongo(options.select),
                sort: options.mongoSort || (options.orderBy ? { [options.orderBy.field]: options.orderBy.ascending ? 1 : -1 } : undefined),
                limit: options.limit,
                skip: options.offset,
                useCache: options.useCache,
                cacheTTL: options.cacheTTL
            }
        );

        return { ...result, source: 'mongodb' };
    }

    private convertFiltersToMongo(filters: Array<{ field: string; operator: string; value: any }>): any {
        const mongoFilter: any = {};
        
        filters.forEach(filter => {
            switch (filter.operator) {
                case 'eq':
                    mongoFilter[filter.field] = filter.value;
                    break;
                case 'neq':
                    mongoFilter[filter.field] = { $ne: filter.value };
                    break;
                case 'gt':
                    mongoFilter[filter.field] = { $gt: filter.value };
                    break;
                case 'gte':
                    mongoFilter[filter.field] = { $gte: filter.value };
                    break;
                case 'lt':
                    mongoFilter[filter.field] = { $lt: filter.value };
                    break;
                case 'lte':
                    mongoFilter[filter.field] = { $lte: filter.value };
                    break;
                case 'like':
                case 'ilike':
                    mongoFilter[filter.field] = { $regex: filter.value, $options: 'i' };
                    break;
                case 'in':
                    mongoFilter[filter.field] = { $in: filter.value };
                    break;
                case 'is':
                    mongoFilter[filter.field] = filter.value === null ? null : filter.value;
                    break;
            }
        });

        return mongoFilter;
    }

    private convertSelectToMongo(select: string | string[] | any): any {
        if (!select || select === '*') {
            return undefined; // Seleccionar todo
        }
        
        if (typeof select === 'string') {
            const fields = select.split(',').map(f => f.trim());
            const projection: any = {};
            fields.forEach(field => {
                projection[field] = 1;
            });
            return projection;
        }
        
        if (Array.isArray(select)) {
            const projection: any = {};
            select.forEach(field => {
                projection[field] = 1;
            });
            return projection;
        }
        
        return select; // Asumir que ya es un objeto de proyección de MongoDB
    }

    // Métodos de utilidad
    public async getPerformanceStats(): Promise<any[]> {
        return queryOptimizer.getPerformanceStats();
    }

    public async getSlowQueries(threshold: number = 1000): Promise<any[]> {
        return queryOptimizer.getSlowQueries(threshold);
    }

    public clearAllCaches(): void {
        optimizedSupabase.clearAllCache();
        optimizedMongo.clearAllCache();
        queryOptimizer.clearStats();
        console.log('🗑️ [Universal DB] Todas las cachés limpiadas');
    }

    public getCacheStats(): { supabase: any; mongodb: any } {
        return {
            supabase: optimizedSupabase.getCacheStats(),
            mongodb: optimizedMongo.getCacheStats()
        };
    }
}

// Exportar instancia singleton
export const universalDb = UniversalDbClient.getInstance();
export default universalDb;