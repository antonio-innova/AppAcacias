import { NextResponse } from 'next/server';
import { universalDb } from '@/lib/universalDbClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

// Endpoint optimizado para obtener usuarios
export async function GET(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    console.log('👥 [API Optimized] GET /api/optimized/users - Iniciando...');

    try {
        const { searchParams } = new URL(req.url);
        
        // Parámetros de consulta
        const role = searchParams.get('role');
        const search = searchParams.get('search');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');
        const useCache = searchParams.get('cache') !== 'false';

        // Construir filtros dinámicamente
        const filters: Array<{ field: string; operator: string; value: any }> = [];
        
        if (role && role !== 'todos') {
            filters.push({ field: 'role', operator: 'eq', value: role });
        }
        
        if (search) {
            // Para Supabase, usar ilike para búsqueda insensible a mayúsculas
            filters.push({ field: 'full_name', operator: 'ilike', value: `%${search}%` });
        }

        // Ejecutar consulta optimizada
        const { data, error, fromCache, source } = await universalDb.query<any>(
            'supabase',
            'profiles',
            {
                filters,
                select: 'id, full_name, role, email, avatar_url, created_at',
                orderBy: { field: 'full_name', ascending: true },
                limit,
                offset,
                useCache,
                cacheTTL: 5 * 60 * 1000, // 5 minutos
                timeout: 15000, // 15 segundos
                retries: 2
            }
        );

        if (error) {
            console.error(`❌ [API Optimized] Error en consulta:`, error);
            const response = NextResponse.json({
                success: false,
                error: 'Error al consultar usuarios',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            }, { status: 500 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        // Procesar datos para respuesta
        const usuarios = (data || []).map((user: any) => {
            const base = user.full_name || user.email || 'Usuario';
            const [nombre, ...resto] = base.split(' ');
            return {
                id: user.id,
                nombres: nombre || base,
                apellidos: resto.join(' ').trim(),
                rol: user.role || '',
                email: user.email || '',
                avatar_url: user.avatar_url,
                created_at: user.created_at
            };
        });

        const elapsedTime = Date.now() - startTime;
        console.log(`✅ [API Optimized] ${usuarios.length} usuarios obtenidos en ${elapsedTime}ms ${fromCache ? '(caché)' : '(BD)'} desde ${source}`);

        const response = NextResponse.json({
            success: true,
            data: usuarios,
            meta: {
                count: usuarios.length,
                limit,
                offset,
                fromCache,
                source,
                elapsedTime,
                filters: filters.length > 0 ? filters : undefined
            }
        });

        return addCorsHeaders(response, req.headers.get('origin'));

    } catch (error: any) {
        const elapsedTime = Date.now() - startTime;
        console.error(`💥 [API Optimized] Error después de ${elapsedTime}ms:`, error);
        
        const response = NextResponse.json({
            success: false,
            error: 'Error interno del servidor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined,
            elapsedTime
        }, { status: 500 });
        
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

// Endpoint para obtener estadísticas de rendimiento
export async function POST(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    try {
        const body = await req.json();
        const { action } = body;

        let result: any = {};

        switch (action) {
            case 'performance_stats':
                result = {
                    stats: await universalDb.getPerformanceStats(),
                    slowQueries: await universalDb.getSlowQueries(1000),
                    cacheStats: universalDb.getCacheStats()
                };
                break;

            case 'clear_cache':
                universalDb.clearAllCaches();
                result = { message: 'Caché limpiada exitosamente' };
                break;

            case 'cache_stats':
                result = universalDb.getCacheStats();
                break;

            default:
                const response = NextResponse.json({
                    success: false,
                    error: 'Acción no válida',
                    availableActions: ['performance_stats', 'clear_cache', 'cache_stats']
                }, { status: 400 });
                return addCorsHeaders(response, req.headers.get('origin'));
        }

        const response = NextResponse.json({
            success: true,
            action,
            data: result
        });

        return addCorsHeaders(response, req.headers.get('origin'));

    } catch (error: any) {
        console.error('❌ [API Optimized] Error en POST:', error);
        
        const response = NextResponse.json({
            success: false,
            error: 'Error interno del servidor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        }, { status: 500 });
        
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
