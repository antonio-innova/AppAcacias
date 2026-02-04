import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongoClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';
import { ObjectId } from 'mongodb';

interface EstudianteDocument {
    _id: ObjectId;
    idU?: string;
    cedula?: string;
    nombres?: string;
    apellidos?: string;
    nombre?: string;
    apellido?: string;
    [key: string]: any;
}

interface AulaDocument {
    _id: ObjectId;
    nombre?: string;
    anio?: string | number;
    año?: string | number;
    seccion?: string;
    asignaciones?: Array<{
        materia?: {
            id?: string;
            nombre?: string;
            codigo?: string;
        };
        profesor?: {
            nombre?: string;
            apellido?: string;
        };
    }>;
    [key: string]: any;
}

export async function GET(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    
    try {
        const { searchParams } = new URL(req.url);
        const cedula = searchParams.get('cedula')?.trim();

        if (!cedula) {
            const response = NextResponse.json({ error: 'Falta el parámetro cedula' }, { status: 400 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log(`🔍 [NOTAS] Buscando estudiante: ${cedula}`);
        
        const db = await getDatabase();
        
        // Preparar variantes de cédula
        const sinCeros = cedula.replace(/^0+/, '');
        const variantesCedula = Array.from(new Set([cedula, sinCeros].filter(Boolean)));
        
        // PASO 1: Buscar estudiante (optimizado con timeout)
        const estudiantesCol = db.collection<EstudianteDocument>('estudiantes');
        const usuariosCol = db.collection<EstudianteDocument>('Usuarios');
        
        let estudiante: EstudianteDocument | null = await Promise.race([
            estudiantesCol.findOne({
                $or: [
                    { idU: { $in: variantesCedula } },
                    { cedula: { $in: variantesCedula } }
                ]
            }),
            new Promise<null>((_, reject) => 
                setTimeout(() => reject(new Error('Timeout buscando en estudiantes')), 5000)
            )
        ]) as EstudianteDocument | null;

        // Si no está en estudiantes, buscar en usuarios
        if (!estudiante) {
            estudiante = await Promise.race([
                usuariosCol.findOne({ cedula: { $in: variantesCedula } }),
                new Promise<null>((_, reject) => 
                    setTimeout(() => reject(new Error('Timeout buscando en usuarios')), 5000)
                )
            ]) as EstudianteDocument | null;
        }

        if (!estudiante || !estudiante._id) {
            console.log(`❌ [NOTAS] Estudiante no encontrado: ${cedula}`);
            const response = NextResponse.json({ 
                error: 'Estudiante no encontrado',
                cedula: cedula
            }, { status: 404 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        const estudianteId = estudiante._id;
        console.log(`✅ [NOTAS] Estudiante encontrado: ${estudianteId}`);

        // PASO 2: Buscar aulas (optimizado)
        const aulasCol = db.collection<AulaDocument>('aulas');
        
        console.log(`🔍 [AULAS] Buscando aulas para estudiante ID: ${estudianteId}`);
        console.log(`🔍 [AULAS] Tipo de estudianteId: ${typeof estudianteId}`);
        
        const aulas: AulaDocument[] = await Promise.race([
            aulasCol.find(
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
            ).toArray(),
            new Promise<AulaDocument[]>((_, reject) => 
                setTimeout(() => reject(new Error('Timeout buscando aulas')), 5000)
            )
        ]) as AulaDocument[];

        console.log(`📚 [AULAS] Aulas encontradas: ${aulas.length}`);
        
        if (aulas.length === 0) {
            console.log(`🔍 [DEBUG] Intentando búsqueda alternativa...`);
            
            // Búsqueda alternativa: buscar por string
            const aulasAlternativa = await aulasCol.find(
                { 'alumnos._id': estudianteId.toString() }
            ).toArray();
            
            console.log(`📚 [ALTERNATIVA] Aulas encontradas con string: ${aulasAlternativa.length}`);
            
            if (aulasAlternativa.length === 0) {
                // Búsqueda más amplia para debug
                const todasLasAulas = await aulasCol.find({}, { 
                    projection: { 
                        _id: 1, 
                        nombre: 1,
                        'alumnos._id': 1 
                    } 
                }).limit(3).toArray();
                
                console.log(`🔍 [DEBUG] Muestra de aulas y sus alumnos:`, JSON.stringify(todasLasAulas, null, 2));
                console.log(`🔍 [DEBUG] Buscando estudiante con ID: ${estudianteId} (${typeof estudianteId})`);
            } else {
                aulas.push(...aulasAlternativa);
            }
        }

        // PASO 3: Procesar aulas y materias
        interface MateriaProcesada {
            _id: string;
            nombre: string;
            codigo: string;
            profesor?: string;
        }

        const aulasProcesadas = aulas.map((aula: AulaDocument) => {
            const materiasMap = new Map<string, MateriaProcesada>();
            
            if (aula.asignaciones && Array.isArray(aula.asignaciones)) {
                aula.asignaciones.forEach((asignacion) => {
                    if (asignacion?.materia?.id) {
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
        console.log(`🎉 [NOTAS] Consulta completada en ${elapsedTime}ms`);

        const response = NextResponse.json({
            success: true,
            estudiante: {
                _id: estudianteId.toString(),
                nombres: estudiante.nombres || estudiante.nombre || '',
                apellidos: estudiante.apellidos || estudiante.apellido || '',
                cedula: estudiante.cedula || estudiante.idU || '',
                nombre: estudiante.nombre || estudiante.nombres || '',
                apellido: estudiante.apellido || estudiante.apellidos || ''
            },
            aulas: aulasProcesadas,
            tiempo: elapsedTime
        });
        
        return addCorsHeaders(response, req.headers.get('origin'));
        
    } catch (error: any) {
        const elapsedTime = Date.now() - startTime;
        console.error(`❌ [NOTAS] Error después de ${elapsedTime}ms:`, error.message);
        
        let errorMessage = 'Error al buscar estudiante';
        let statusCode = 500;
        
        if (error.message?.includes('Timeout')) {
            errorMessage = 'La consulta tardó demasiado. Intenta nuevamente.';
            statusCode = 408;
        } else if (error.message?.includes('no encontrado')) {
            errorMessage = 'Estudiante no encontrado';
            statusCode = 404;
        }
        
        const response = NextResponse.json({
            success: false,
            error: errorMessage,
            details: process.env.NODE_ENV === 'development' ? error.message : undefined,
            tiempo: elapsedTime
        }, { status: statusCode });
        
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
