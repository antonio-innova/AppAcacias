// Ejemplos de uso del sistema de consultas optimizado
import { universalDb } from '../universalDbClient';
import { optimizedSupabase } from '../optimizedSupabaseClient';
import { optimizedMongo } from '../optimizedMongoClient';
import { queryOptimizer } from '../queryOptimizer';

// ============================================================================
// EJEMPLOS DE USO DEL CLIENTE UNIVERSAL
// ============================================================================

// Ejemplo 1: Consulta simple en Supabase
export async function ejemploConsultaSupabase() {
    console.log('📋 Ejemplo: Consulta optimizada en Supabase');
    
    const { data, error, fromCache } = await universalDb.query<any>(
        'supabase',
        'profiles',
        {
            filters: [
                { field: 'role', operator: 'eq', value: 'alumno' }
            ],
            select: 'id, full_name, email, role',
            orderBy: { field: 'full_name', ascending: true },
            limit: 50,
            useCache: true,
            cacheTTL: 5 * 60 * 1000 // 5 minutos
        }
    );

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log(`✅ Encontrados ${data?.length} alumnos ${fromCache ? '(desde caché)' : '(desde BD)'}`);
    return data;
}

// Ejemplo 2: Consulta simple en MongoDB
export async function ejemploConsultaMongoDB() {
    console.log('📋 Ejemplo: Consulta optimizada en MongoDB');
    
    const { data, error, fromCache } = await universalDb.query<any>(
        'mongodb',
        'estudiantes',
        {
            filters: [
                { field: 'nombres', operator: 'like', value: 'Juan%' }
            ],
            select: ['nombres', 'apellidos', 'cedula', 'idU'],
            orderBy: { field: 'nombres', ascending: true },
            limit: 100,
            useCache: true
        }
    );

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log(`✅ Encontrados ${data?.length} estudiantes ${fromCache ? '(desde caché)' : '(desde BD)'}`);
    return data;
}

// Ejemplo 3: Búsqueda de un solo registro
export async function ejemploBuscarEstudiante(cedula: string) {
    console.log(`🔍 Ejemplo: Buscar estudiante por cédula ${cedula}`);
    
    const { data, error, fromCache } = await universalDb.findOne<any>(
        'mongodb',
        'estudiantes',
        {
            filters: [
                { field: 'cedula', operator: 'eq', value: cedula }
            ],
            select: ['nombres', 'apellidos', 'cedula', 'idU'],
            useCache: true
        }
    );

    if (error) {
        console.error('Error:', error);
        return null;
    }

    if (data) {
        console.log(`✅ Estudiante encontrado: ${data.nombres} ${data.apellidos} ${fromCache ? '(caché)' : '(BD)'}`);
    } else {
        console.log('❌ Estudiante no encontrado');
    }

    return data;
}

// Ejemplo 4: Inserción optimizada
export async function ejemploInsertarConversacion(usuario1: string, usuario2: string) {
    console.log('📝 Ejemplo: Insertar nueva conversación');
    
    const { data, error } = await universalDb.insert<any>(
        'supabase',
        'conversaciones',
        {
            usuario1_id: usuario1,
            usuario2_id: usuario2,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            select: 'id, usuario1_id, usuario2_id, created_at'
        }
    );

    if (error) {
        console.error('Error:', error);
        return null;
    }

    console.log(`✅ Conversación creada con ID: ${data?.[0]?.id}`);
    return data?.[0];
}

// Ejemplo 5: Actualización optimizada
export async function ejemploActualizarPerfil(userId: string, nuevosDatos: any) {
    console.log(`✏️ Ejemplo: Actualizar perfil del usuario ${userId}`);
    
    const { data, error } = await universalDb.update<any>(
        'supabase',
        'profiles',
        {
            full_name: nuevosDatos.full_name,
            updated_at: new Date().toISOString()
        },
        [
            { field: 'id', operator: 'eq', value: userId }
        ],
        {
            select: 'id, full_name, updated_at'
        }
    );

    if (error) {
        console.error('Error:', error);
        return null;
    }

    console.log(`✅ Perfil actualizado: ${data?.[0]?.full_name}`);
    return data?.[0];
}

// ============================================================================
// EJEMPLOS DE CONSULTAS COMPLEJAS Y OPTIMIZACIONES AVANZADAS
// ============================================================================

// Ejemplo 6: Consulta paginada optimizada
export async function ejemploConsultaPaginada() {
    console.log('📄 Ejemplo: Consulta paginada optimizada');
    
    const result = await queryOptimizer.optimizePaginatedQuery(
        'obtener_todos_alumnos',
        async (offset: number, limit: number) => {
            const { data } = await universalDb.query<any>(
                'supabase',
                'profiles',
                {
                    filters: [
                        { field: 'role', operator: 'eq', value: 'alumno' }
                    ],
                    select: 'id, full_name, email',
                    orderBy: { field: 'full_name', ascending: true },
                    limit,
                    offset,
                    useCache: false // No usar caché para paginación
                }
            );
            return data || [];
        },
        {
            pageSize: 25,
            maxPages: 10
        }
    );

    console.log(`✅ Consulta paginada completada: ${result.data.length} registros en ${result.totalPages} páginas`);
    return result;
}

// Ejemplo 7: Consulta batch optimizada
export async function ejemploConsultaBatch(cedulasEstudiantes: string[]) {
    console.log(`🔄 Ejemplo: Consulta batch de ${cedulasEstudiantes.length} estudiantes`);
    
    const result = await queryOptimizer.optimizeBatchQuery(
        'buscar_estudiantes_batch',
        cedulasEstudiantes,
        async (batch: string[]) => {
            const { data } = await universalDb.query<any>(
                'mongodb',
                'estudiantes',
                {
                    filters: [
                        { field: 'cedula', operator: 'in', value: batch }
                    ],
                    select: ['nombres', 'apellidos', 'cedula'],
                    useCache: true
                }
            );
            return data || [];
        },
        {
            batchSize: 50,
            concurrency: 3,
            delayBetweenBatches: 100
        }
    );

    console.log(`✅ Consulta batch completada: ${result.length} estudiantes encontrados`);
    return result;
}

// Ejemplo 8: Consulta con timeout y reintentos
export async function ejemploConsultaConReintentos() {
    console.log('🔄 Ejemplo: Consulta con timeout y reintentos');
    
    try {
        const result = await queryOptimizer.optimizeQuery(
            'consulta_compleja_estudiantes',
            async () => {
                // Simular una consulta compleja que podría fallar
                const { data } = await universalDb.query<any>(
                    'mongodb',
                    'estudiantes',
                    {
                        mongoFilter: {
                            $and: [
                                { nombres: { $regex: 'a', $options: 'i' } },
                                { apellidos: { $regex: 'e', $options: 'i' } }
                            ]
                        },
                        select: ['nombres', 'apellidos', 'cedula'],
                        limit: 1000
                    }
                );
                return data;
            },
            {
                timeout: 15000, // 15 segundos
                retries: 3,
                logPerformance: true
            }
        );

        console.log(`✅ Consulta con reintentos completada: ${result?.length} resultados`);
        return result;
    } catch (error) {
        console.error('❌ Consulta falló después de todos los reintentos:', error);
        return null;
    }
}

// ============================================================================
// EJEMPLOS DE MONITOREO Y ESTADÍSTICAS
// ============================================================================

// Ejemplo 9: Obtener estadísticas de rendimiento
export async function ejemploEstadisticasRendimiento() {
    console.log('📊 Ejemplo: Estadísticas de rendimiento');
    
    const stats = await universalDb.getPerformanceStats();
    
    console.log('📈 Top 10 consultas por tiempo promedio:');
    stats.slice(0, 10).forEach((stat, index) => {
        console.log(`${index + 1}. ${stat.queryName}: ${stat.avgTime}ms promedio (${stat.count} ejecuciones, ${stat.errorRate}% errores)`);
    });

    return stats;
}

// Ejemplo 10: Identificar consultas lentas
export async function ejemploConsultasLentas() {
    console.log('🐌 Ejemplo: Identificar consultas lentas');
    
    const slowQueries = await universalDb.getSlowQueries(2000); // Más de 2 segundos
    
    if (slowQueries.length === 0) {
        console.log('✅ No hay consultas lentas detectadas');
    } else {
        console.log(`⚠️ ${slowQueries.length} consultas lentas detectadas:`);
        slowQueries.forEach((query, index) => {
            console.log(`${index + 1}. ${query.queryName}: ${query.avgTime}ms promedio`);
        });
    }

    return slowQueries;
}

// Ejemplo 11: Estadísticas de caché
export async function ejemploEstadisticasCache() {
    console.log('💾 Ejemplo: Estadísticas de caché');
    
    const cacheStats = universalDb.getCacheStats();
    
    console.log(`📊 Caché Supabase: ${cacheStats.supabase.size} entradas`);
    console.log(`📊 Caché MongoDB: ${cacheStats.mongodb.size} entradas`);
    
    if (cacheStats.supabase.keys.length > 0) {
        console.log('🔑 Claves en caché Supabase:', cacheStats.supabase.keys.slice(0, 5));
    }
    
    if (cacheStats.mongodb.keys.length > 0) {
        console.log('🔑 Claves en caché MongoDB:', cacheStats.mongodb.keys.slice(0, 5));
    }

    return cacheStats;
}

// ============================================================================
// FUNCIÓN DE DEMOSTRACIÓN COMPLETA
// ============================================================================

export async function ejecutarTodosLosEjemplos() {
    console.log('🚀 Iniciando demostración completa del sistema optimizado');
    console.log('='.repeat(80));

    try {
        // Ejemplos básicos
        await ejemploConsultaSupabase();
        await ejemploConsultaMongoDB();
        await ejemploBuscarEstudiante('12345678');
        
        // Ejemplos avanzados
        await ejemploConsultaPaginada();
        await ejemploConsultaBatch(['12345678', '87654321', '11111111']);
        await ejemploConsultaConReintentos();
        
        // Estadísticas
        await ejemploEstadisticasRendimiento();
        await ejemploConsultasLentas();
        await ejemploEstadisticasCache();
        
        console.log('='.repeat(80));
        console.log('✅ Demostración completa finalizada exitosamente');
        
    } catch (error) {
        console.error('❌ Error en la demostración:', error);
    }
}
