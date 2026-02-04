import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongoClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

// GET /api/estudiante?cedula=XXXXX
export async function GET(req: Request) {
    // Manejar CORS preflight
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    console.log('📥 GET /api/estudiante - Iniciando...');

    try {
        const { searchParams } = new URL(req.url);
        const cedula = searchParams.get('cedula')?.trim();

        if (!cedula) {
            const response = NextResponse.json({ error: 'Falta el parámetro cedula' }, { status: 400 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log('🔍 Conectando a MongoDB...');
        const dbStartTime = Date.now();
        const db = await getDatabase();
        console.log(`✅ MongoDB conectado en ${Date.now() - dbStartTime}ms`);
        const estudiantesCol = db.collection('estudiantes');
        const usuariosCol = db.collection('Usuarios');
        const aulasCol = db.collection('aulas');

        // Variantes: con y sin ceros iniciales
        const sinCeros = cedula.replace(/^0+/, '');
        const variantesCedula = Array.from(new Set([cedula, sinCeros].filter(Boolean)));

        console.log('🔍 Buscando estudiante con cédula:', cedula);

        // Búsqueda simplificada y optimizada
        let estudiante = await estudiantesCol.findOne({
            $or: [
                { idU: { $in: variantesCedula } },
                { cedula: { $in: variantesCedula } }
            ]
        });

        // Si no está en estudiantes, buscar en Usuarios
        if (!estudiante) {
            estudiante = await usuariosCol.findOne({
                cedula: { $in: variantesCedula }
            });
        }

        if (!estudiante) {
            console.log('Estudiante no encontrado en ninguna colección');
            const response = NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log('Estudiante encontrado:', estudiante._id.toString());

        const estudianteId = estudiante._id;
        const estudianteIdStr = estudianteId.toString();

        // Buscar aulas donde esté el estudiante en el array alumnos
        // Usar proyección para obtener solo los campos necesarios y mejorar rendimiento
        const aulas = await aulasCol
            .find(
                { 'alumnos._id': estudianteId },
                { 
                    projection: { 
                        _id: 1, 
                        nombre: 1, 
                        anio: 1, 
                        año: 1, 
                        seccion: 1, 
                        'asignaciones.materia': 1, 
                        'asignaciones.profesor': 1 
                    } 
                }
            )
            .toArray();

        console.log('Aulas encontradas:', aulas.length);

        // Procesar las aulas y extraer las materias de asignaciones
        const aulasSanitizadas = aulas.map((aula: any) => {
            // Extraer las materias únicas de las asignaciones
            const materiasMap = new Map();
            
            if (aula.asignaciones && Array.isArray(aula.asignaciones)) {
                aula.asignaciones.forEach((asignacion: any) => {
                    if (asignacion.materia && asignacion.materia.id) {
                        const materiaId = asignacion.materia.id;
                        if (!materiasMap.has(materiaId)) {
                            const profesor = asignacion.profesor || {};
                            const profesorNombre = [profesor.nombre, profesor.apellido].filter(Boolean).join(' ').trim();
                            materiasMap.set(materiaId, {
                                _id: materiaId,
                                nombre: asignacion.materia.nombre || '',
                                codigo: asignacion.materia.codigo || '',
                                profesor: profesorNombre || undefined
                            });
                    }
                }
                });
            }

            return {
            _id: aula._id.toString(),
                nombre: aula.nombre || `${aula.anio || aula.año}° ${aula.seccion}`,
                año: aula.anio || aula.año || '',
                seccion: aula.seccion || '',
                materias: Array.from(materiasMap.values())
            };
        });

        const elapsedTime = Date.now() - startTime;
        console.log(`✅ Estudiante encontrado en ${elapsedTime}ms`);

        const response = NextResponse.json({
            estudiante: {
                ...estudiante,
                _id: estudianteIdStr,
                nombre: estudiante.nombre || estudiante.nombres || '',
                apellido: estudiante.apellido || estudiante.apellidos || '',
                nombres: estudiante.nombres || estudiante.nombre || '',
                apellidos: estudiante.apellidos || estudiante.apellido || ''
            },
            aulas: aulasSanitizadas
        });
        return addCorsHeaders(response, req.headers.get('origin'));
    } catch (error: any) {
        const elapsedTime = Date.now() - startTime;
        console.error(`❌ Error en /api/estudiante después de ${elapsedTime}ms:`, error.message);
        
        // Determinar tipo de error para mejor mensaje al usuario
        let errorMessage = 'Error interno del servidor';
        let statusCode = 500;
        
        if (error.name === 'MongoTimeoutError' || error.message?.includes('timeout')) {
            errorMessage = 'La consulta tardó demasiado. Verifica tu conexión e intenta nuevamente.';
            statusCode = 408; // Request Timeout
        } else if (error.name === 'MongoNetworkError') {
            errorMessage = 'Error de conexión con la base de datos. Intenta nuevamente.';
            statusCode = 503; // Service Unavailable
        } else if (error.message?.includes('cedula')) {
            errorMessage = 'Error al buscar estudiante. Verifica la cédula ingresada.';
            statusCode = 400; // Bad Request
        }
        
        const response = NextResponse.json({ 
            error: errorMessage, 
            details: process.env.NODE_ENV === 'development' ? error.message : undefined,
            timeout: elapsedTime > 30000
        }, { status: statusCode });
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

// Manejar OPTIONS para CORS preflight
export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
