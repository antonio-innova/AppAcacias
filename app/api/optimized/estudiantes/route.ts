import { NextResponse } from 'next/server';
import { universalDb } from '@/lib/universalDbClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

// Endpoint optimizado para buscar estudiantes en MongoDB
export async function GET(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    console.log('🎓 [API Optimized] GET /api/optimized/estudiantes - Iniciando...');

    try {
        const { searchParams } = new URL(req.url);
        
        // Parámetros de consulta
        const cedula = searchParams.get('cedula')?.trim();
        const nombre = searchParams.get('nombre')?.trim();
        const limit = parseInt(searchParams.get('limit') || '100');
        const offset = parseInt(searchParams.get('offset') || '0');
        const useCache = searchParams.get('cache') !== 'false';

        // Validar que al menos un parámetro de búsqueda esté presente
        if (!cedula && !nombre) {
            const response = NextResponse.json({
                success: false,
                error: 'Se requiere al menos un parámetro de búsqueda (cedula o nombre)'
            }, { status: 400 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        // Construir filtros para MongoDB
        let mongoFilter: any = {};

        if (cedula) {
            // Búsqueda optimizada por cédula (con y sin ceros iniciales)
            const sinCeros = cedula.replace(/^0+/, '');
            const variantesCedula = Array.from(new Set([cedula, sinCeros].filter(Boolean)));
            
            mongoFilter = {
                $or: [
                    { idU: { $in: variantesCedula } },
                    { cedula: { $in: variantesCedula } }
                ]
            };
        } else if (nombre) {
            // Búsqueda por nombre (insensible a mayúsculas)
            mongoFilter = {
                $or: [
                    { nombres: { $regex: nombre, $options: 'i' } },
                    { apellidos: { $regex: nombre, $options: 'i' } },
                    { nombre: { $regex: nombre, $options: 'i' } },
                    { apellido: { $regex: nombre, $options: 'i' } }
                ]
            };
        }

        // Ejecutar consulta optimizada
        const { data, error, fromCache, source } = await universalDb.query<any>(
            'mongodb',
            'estudiantes',
            {
                mongoFilter,
                select: ['_id', 'idU', 'cedula', 'nombres', 'apellidos', 'nombre', 'apellido', 'email'],
                orderBy: { field: 'nombres', ascending: true },
                limit,
                offset,
                useCache,
                cacheTTL: 10 * 60 * 1000, // 10 minutos
                timeout: 20000, // 20 segundos
                retries: 3
            }
        );

        if (error) {
            console.error(`❌ [API Optimized] Error en consulta MongoDB:`, error);
            const response = NextResponse.json({
                success: false,
                error: 'Error al consultar estudiantes',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            }, { status: 500 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        // Procesar y normalizar datos
        const estudiantes = (data || []).map((est: any) => ({
            _id: est._id?.toString(),
            idU: est.idU || est.cedula,
            cedula: est.cedula || est.idU,
            nombres: est.nombres || est.nombre || '',
            apellidos: est.apellidos || est.apellido || '',
            email: est.email || '',
            nombreCompleto: `${est.nombres || est.nombre || ''} ${est.apellidos || est.apellido || ''}`.trim()
        }));

        const elapsedTime = Date.now() - startTime;
        console.log(`✅ [API Optimized] ${estudiantes.length} estudiantes encontrados en ${elapsedTime}ms ${fromCache ? '(caché)' : '(BD)'} desde ${source}`);

        const response = NextResponse.json({
            success: true,
            data: estudiantes,
            meta: {
                count: estudiantes.length,
                limit,
                offset,
                fromCache,
                source,
                elapsedTime,
                searchParams: {
                    cedula: cedula || undefined,
                    nombre: nombre || undefined
                }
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

// Endpoint para buscar un estudiante específico
export async function POST(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    console.log('🔍 [API Optimized] POST /api/optimized/estudiantes - Búsqueda específica...');

    try {
        const body = await req.json();
        const { cedula, incluirAulas = false, useCache = true } = body;

        if (!cedula) {
            const response = NextResponse.json({
                success: false,
                error: 'Se requiere el parámetro cedula'
            }, { status: 400 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        // Buscar estudiante
        const { data: estudiante, error: estudianteError, fromCache } = await universalDb.findOne<any>(
            'mongodb',
            'estudiantes',
            {
                mongoFilter: {
                    $or: [
                        { idU: cedula },
                        { cedula: cedula },
                        { idU: cedula.replace(/^0+/, '') },
                        { cedula: cedula.replace(/^0+/, '') }
                    ]
                },
                select: ['_id', 'idU', 'cedula', 'nombres', 'apellidos', 'nombre', 'apellido', 'email'],
                useCache,
                cacheTTL: 15 * 60 * 1000 // 15 minutos
            }
        );

        if (estudianteError) {
            console.error(`❌ [API Optimized] Error buscando estudiante:`, estudianteError);
            const response = NextResponse.json({
                success: false,
                error: 'Error al buscar estudiante',
                details: process.env.NODE_ENV === 'development' ? estudianteError.message : undefined
            }, { status: 500 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        if (!estudiante) {
            const response = NextResponse.json({
                success: false,
                error: 'Estudiante no encontrado',
                cedula
            }, { status: 404 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        // Preparar respuesta base
        const resultado: any = {
            estudiante: {
                _id: estudiante._id?.toString(),
                idU: estudiante.idU || estudiante.cedula,
                cedula: estudiante.cedula || estudiante.idU,
                nombres: estudiante.nombres || estudiante.nombre || '',
                apellidos: estudiante.apellidos || estudiante.apellido || '',
                email: estudiante.email || '',
                nombreCompleto: `${estudiante.nombres || estudiante.nombre || ''} ${estudiante.apellidos || estudiante.apellido || ''}`.trim()
            }
        };

        // Si se solicitan las aulas, buscarlas también
        if (incluirAulas) {
            const { data: aulas, error: aulasError } = await universalDb.query<any>(
                'mongodb',
                'aulas',
                {
                    mongoFilter: { 'alumnos._id': estudiante._id },
                    select: ['_id', 'nombre', 'anio', 'año', 'seccion', 'asignaciones.materia'],
                    useCache,
                    cacheTTL: 10 * 60 * 1000
                }
            );

            if (!aulasError && aulas) {
                resultado.aulas = aulas.map((aula: any) => ({
                    _id: aula._id?.toString(),
                    nombre: aula.nombre || `${aula.anio || aula.año || ''}° ${aula.seccion || ''}`,
                    año: aula.anio || aula.año || '',
                    seccion: aula.seccion || '',
                    materias: aula.asignaciones?.map((asig: any) => ({
                        id: asig.materia?.id,
                        nombre: asig.materia?.nombre,
                        codigo: asig.materia?.codigo
                    })).filter((m: any) => m.id) || []
                }));
            }
        }

        const elapsedTime = Date.now() - startTime;
        console.log(`✅ [API Optimized] Estudiante encontrado: ${resultado.estudiante.nombreCompleto} en ${elapsedTime}ms ${fromCache ? '(caché)' : '(BD)'}`);

        const response = NextResponse.json({
            success: true,
            data: resultado,
            meta: {
                fromCache,
                elapsedTime,
                incluirAulas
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

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
