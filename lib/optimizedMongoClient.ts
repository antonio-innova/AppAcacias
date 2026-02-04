import { MongoClient, Db, Collection, CreateIndexesOptions } from 'mongodb';

// Cliente optimizado de MongoDB con pooling y caché
class OptimizedMongoClient {
    private static instance: OptimizedMongoClient;
    private client: MongoClient | null = null;
    private db: Db | null = null;
    private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
    private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos por defecto
    private readonly DB_NAME = 'DBAcademico';

    private constructor() {}

    public static getInstance(): OptimizedMongoClient {
        if (!OptimizedMongoClient.instance) {
            OptimizedMongoClient.instance = new OptimizedMongoClient();
        }
        return OptimizedMongoClient.instance;
    }

    public async connect(): Promise<Db> {
        if (this.db) {
            return this.db;
        }

        try {
            console.log('🔗 [MongoDB] Conectando con configuración optimizada...');
            
            const uri = process.env.MONGODB_URI || 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
            
            this.client = new MongoClient(uri, {
                // Configuraciones de pool optimizadas
                maxPoolSize: 20,        // Máximo 20 conexiones
                minPoolSize: 5,         // Mínimo 5 conexiones
                maxIdleTimeMS: 30000,   // 30 segundos de idle
                serverSelectionTimeoutMS: 5000,  // 5 segundos para seleccionar servidor
                socketTimeoutMS: 45000, // 45 segundos para operaciones
                connectTimeoutMS: 10000, // 10 segundos para conectar
                
                // Configuraciones de rendimiento
                retryWrites: true,
                retryReads: true,
                readPreference: 'primaryPreferred',
                
                // Compresión para reducir tráfico de red
                compressors: ['snappy', 'zlib'],
                
                // Configuraciones de heartbeat
                heartbeatFrequencyMS: 10000,
            });

            await this.client.connect();
            this.db = this.client.db(this.DB_NAME);
            
            console.log('✅ [MongoDB] Conectado exitosamente con pool optimizado');
            
            // Crear índices automáticamente
            await this.createOptimizedIndexes();
            
            return this.db;
        } catch (error: any) {
            console.error('❌ [MongoDB] Error de conexión:', error.message);
            throw error;
        }
    }

    public async getDatabase(): Promise<Db> {
        if (!this.db) {
            return await this.connect();
        }
        return this.db;
    }

    // Método optimizado para consultas con caché
    public async optimizedFind<T>(
        collectionName: string,
        filter: any = {},
        options: {
            projection?: any;
            sort?: any;
            limit?: number;
            skip?: number;
            useCache?: boolean;
            cacheTTL?: number;
        } = {}
    ): Promise<{ data: T[] | null; error: any; fromCache: boolean }> {
        const {
            projection,
            sort,
            limit,
            skip,
            useCache = true,
            cacheTTL = this.CACHE_TTL
        } = options;

        // Generar clave de caché
        const cacheKey = this.generateCacheKey(collectionName, { filter, options });

        // Verificar caché
        if (useCache && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey)!;
            if (Date.now() - cached.timestamp < cached.ttl) {
                console.log(`🚀 [MongoDB Cache Hit] ${collectionName}: ${cacheKey}`);
                return { data: cached.data, error: null, fromCache: true };
            } else {
                this.cache.delete(cacheKey);
            }
        }

        const startTime = Date.now();
        console.log(`🔍 [MongoDB Query] ${collectionName}: Iniciando consulta optimizada`);

        try {
            const db = await this.getDatabase();
            const collection = db.collection(collectionName);

            // Construir consulta optimizada
            let cursor = collection.find(filter);

            if (projection) {
                cursor = cursor.project(projection);
            }

            if (sort) {
                cursor = cursor.sort(sort);
            }

            if (skip) {
                cursor = cursor.skip(skip);
            }

            if (limit) {
                cursor = cursor.limit(limit);
            }

            // Usar hint para optimizar consultas comunes
            if (this.shouldUseIndex(collectionName, filter)) {
                const indexHint = this.getIndexHint(collectionName, filter);
                if (indexHint) {
                    cursor = cursor.hint(indexHint);
                }
            }

            const data = await cursor.toArray() as T[];
            const elapsedTime = Date.now() - startTime;

            console.log(`✅ [MongoDB Success] ${collectionName}: ${data.length} documentos en ${elapsedTime}ms`);

            // Guardar en caché
            if (useCache && data) {
                this.cache.set(cacheKey, {
                    data,
                    timestamp: Date.now(),
                    ttl: cacheTTL
                });
                console.log(`💾 [MongoDB Cache Set] ${collectionName}: ${cacheKey}`);
            }

            return { data, error: null, fromCache: false };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`❌ [MongoDB Error] ${collectionName}: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error, fromCache: false };
        }
    }

    // Método optimizado para búsqueda de un documento
    public async optimizedFindOne<T>(
        collectionName: string,
        filter: any = {},
        options: {
            projection?: any;
            useCache?: boolean;
            cacheTTL?: number;
        } = {}
    ): Promise<{ data: T | null; error: any; fromCache: boolean }> {
        const { projection, useCache = true, cacheTTL = this.CACHE_TTL } = options;

        const cacheKey = this.generateCacheKey(collectionName, { filter, options, single: true });

        // Verificar caché
        if (useCache && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey)!;
            if (Date.now() - cached.timestamp < cached.ttl) {
                console.log(`🚀 [MongoDB Cache Hit] ${collectionName}: ${cacheKey}`);
                return { data: cached.data, error: null, fromCache: true };
            } else {
                this.cache.delete(cacheKey);
            }
        }

        const startTime = Date.now();
        console.log(`🔍 [MongoDB FindOne] ${collectionName}: Iniciando búsqueda optimizada`);

        try {
            const db = await this.getDatabase();
            const collection = db.collection(collectionName);

            const data = await collection.findOne(filter, { projection }) as T | null;
            const elapsedTime = Date.now() - startTime;

            console.log(`✅ [MongoDB FindOne Success] ${collectionName}: ${data ? 'Encontrado' : 'No encontrado'} en ${elapsedTime}ms`);

            // Guardar en caché
            if (useCache) {
                this.cache.set(cacheKey, {
                    data,
                    timestamp: Date.now(),
                    ttl: cacheTTL
                });
            }

            return { data, error: null, fromCache: false };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`❌ [MongoDB FindOne Error] ${collectionName}: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error, fromCache: false };
        }
    }

    // Método optimizado para agregaciones
    public async optimizedAggregate<T>(
        collectionName: string,
        pipeline: any[],
        options: {
            useCache?: boolean;
            cacheTTL?: number;
            allowDiskUse?: boolean;
        } = {}
    ): Promise<{ data: T[] | null; error: any; fromCache: boolean }> {
        const { useCache = true, cacheTTL = this.CACHE_TTL, allowDiskUse = true } = options;

        const cacheKey = this.generateCacheKey(collectionName, { pipeline, aggregate: true });

        // Verificar caché
        if (useCache && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey)!;
            if (Date.now() - cached.timestamp < cached.ttl) {
                console.log(`🚀 [MongoDB Aggregate Cache Hit] ${collectionName}: ${cacheKey}`);
                return { data: cached.data, error: null, fromCache: true };
            } else {
                this.cache.delete(cacheKey);
            }
        }

        const startTime = Date.now();
        console.log(`🔍 [MongoDB Aggregate] ${collectionName}: Iniciando agregación optimizada`);

        try {
            const db = await this.getDatabase();
            const collection = db.collection(collectionName);

            const data = await collection.aggregate(pipeline, {
                allowDiskUse,
                cursor: { batchSize: 1000 }
            }).toArray() as T[];

            const elapsedTime = Date.now() - startTime;
            console.log(`✅ [MongoDB Aggregate Success] ${collectionName}: ${data.length} documentos en ${elapsedTime}ms`);

            // Guardar en caché
            if (useCache && data) {
                this.cache.set(cacheKey, {
                    data,
                    timestamp: Date.now(),
                    ttl: cacheTTL
                });
            }

            return { data, error: null, fromCache: false };

        } catch (error: any) {
            const elapsedTime = Date.now() - startTime;
            console.error(`❌ [MongoDB Aggregate Error] ${collectionName}: ${error.message} (${elapsedTime}ms)`);
            return { data: null, error, fromCache: false };
        }
    }

    // Crear índices optimizados automáticamente
    private async createOptimizedIndexes(): Promise<void> {
        try {
            console.log('📊 [MongoDB] Creando índices optimizados...');
            const db = await this.getDatabase();

            const indexOperations: Array<{
                collection: string;
                indexes: Array<{ key: Record<string, number | string>; name: string }>;
            }> = [
                // Estudiantes
                {
                    collection: 'estudiantes',
                    indexes: [
                        { key: { idU: 1, cedula: 1 }, name: 'idx_estudiantes_id_cedula' },
                        { key: { '$**': 'text' }, name: 'idx_estudiantes_text' },
                        { key: { nombres: 1, apellidos: 1 }, name: 'idx_estudiantes_nombres' }
                    ]
                },
                // Usuarios
                {
                    collection: 'Usuarios',
                    indexes: [
                        { key: { cedula: 1 }, name: 'idx_usuarios_cedula' },
                        { key: { email: 1 }, name: 'idx_usuarios_email' }
                    ]
                },
                // Aulas
                {
                    collection: 'aulas',
                    indexes: [
                        { key: { 'alumnos._id': 1 }, name: 'idx_aulas_alumnos_id' },
                        { key: { anio: 1, seccion: 1 }, name: 'idx_aulas_anio_seccion' },
                        { key: { 'asignaciones.materia.id': 1 }, name: 'idx_aulas_materia_id' }
                    ]
                }
            ];

            for (const { collection, indexes } of indexOperations) {
                const coll = db.collection(collection);
                
                for (const index of indexes) {
                    try {
                        await coll.createIndex(index.key as any, { 
                            name: index.name,
                            background: true,
                            sparse: true
                        } as CreateIndexesOptions);
                        console.log(`✅ [MongoDB Index] ${collection}.${index.name} creado`);
                    } catch (error: any) {
                        if (error.code !== 85) { // Index already exists
                            console.warn(`⚠️ [MongoDB Index] ${collection}.${index.name}: ${error.message}`);
                        }
                    }
                }
            }

            console.log('✅ [MongoDB] Índices optimizados creados');
        } catch (error: any) {
            console.error('❌ [MongoDB] Error creando índices:', error.message);
        }
    }

    // Utilidades para optimización de consultas
    private shouldUseIndex(collectionName: string, filter: any): boolean {
        const indexableFields = {
            'estudiantes': ['idU', 'cedula', '_id'],
            'Usuarios': ['cedula', 'email', '_id'],
            'aulas': ['alumnos._id', 'anio', 'seccion', '_id']
        };

        const fields = indexableFields[collectionName as keyof typeof indexableFields] || [];
        return fields.some(field => filter[field] !== undefined);
    }

    private getIndexHint(collectionName: string, filter: any): any {
        if (collectionName === 'estudiantes' && (filter.idU || filter.cedula)) {
            return { idU: 1, cedula: 1 };
        }
        if (collectionName === 'Usuarios' && filter.cedula) {
            return { cedula: 1 };
        }
        if (collectionName === 'aulas' && filter['alumnos._id']) {
            return { 'alumnos._id': 1 };
        }
        return null;
    }

    // Utilidades de caché
    private generateCacheKey(collectionName: string, options: any): string {
        return `${collectionName}_${this.hashString(JSON.stringify(options))}`;
    }

    private hashString(str: string): string {
        let hash = 0;
        if (str.length === 0) return hash.toString();
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    }

    public clearCacheByCollection(collectionName: string): void {
        const keysToDelete: string[] = [];
        this.cache.forEach((_, key) => {
            if (key.startsWith(collectionName)) {
                keysToDelete.push(key);
            }
        });
        keysToDelete.forEach(key => this.cache.delete(key));
        console.log(`🗑️ [MongoDB Cache Clear] ${collectionName}: ${keysToDelete.length} entradas eliminadas`);
    }

    public clearAllCache(): void {
        this.cache.clear();
        console.log(`🗑️ [MongoDB Cache Clear] Toda la caché eliminada`);
    }

    public async close(): Promise<void> {
        if (this.client) {
            await this.client.close();
            this.client = null;
            this.db = null;
            console.log('🔌 [MongoDB] Conexión cerrada');
        }
    }

    public getCacheStats(): { size: number; keys: string[] } {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys())
        };
    }
}

// Exportar instancia singleton
export const optimizedMongo = OptimizedMongoClient.getInstance();
export default optimizedMongo;
