import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongoClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

interface ActividadCalificacion {
    alumnoId: ObjectId | string;
    nota: number | null;
    observaciones?: string;
    tipoCalificacion?: string;
    evidencia?: string;
    fechaCreacion?: string;
}

interface Actividad {
    _id?: ObjectId | string;
    nombre?: string;
    descripcion?: string;
    fechaCreacion?: string;
    fechaEntrega?: string | null;
    puntosMaximos?: number;
    porcentaje?: number;
    momento?: number;
    calificaciones?: ActividadCalificacion[];
}

interface Asignacion {
    materia?: {
        id?: string;
        nombre?: string;
        codigo?: string;
    };
    profesor?: {
        nombre?: string;
        apellido?: string;
    };
    actividades?: Actividad[];
}

interface AulaDocument {
    _id: ObjectId;
    nombre?: string;
    anio?: string | number;
    año?: string | number;
    seccion?: string;
    asignaciones?: Asignacion[];
    alumnos?: Array<{ _id: ObjectId }>;
    [key: string]: any;
}

export async function GET(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    
    try {
        const { searchParams } = new URL(req.url);
        const materiaId = searchParams.get('materiaId');
        const estudianteId = searchParams.get('estudianteId');

        if (!materiaId || !estudianteId) {
            const response = NextResponse.json({ 
                error: 'Faltan parámetros materiaId o estudianteId' 
            }, { status: 400 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log(`📊 [ACTIVIDADES] Buscando para materia: ${materiaId}, estudiante: ${estudianteId}`);

        const db = await getDatabase();
        const aulasCol = db.collection<AulaDocument>('aulas');

        const estudianteObjId = new ObjectId(estudianteId);

        // Buscar el aula con timeout - PRIMERO con ObjectId
        let aula: AulaDocument | null = await Promise.race([
            aulasCol.findOne({ 'alumnos._id': estudianteObjId }),
            new Promise<null>((_, reject) => 
                setTimeout(() => reject(new Error('Timeout buscando aula')), 5000)
            )
        ]) as AulaDocument | null;

        // Si no encuentra con ObjectId, intentar con string
        if (!aula) {
            console.log(`🔍 [ACTIVIDADES] No encontrado con ObjectId, intentando con string...`);
            aula = await aulasCol.findOne({ 'alumnos._id': estudianteId });
        }

        if (!aula || !aula._id) {
            console.log(`❌ [ACTIVIDADES] No se encontró aula para estudiante: ${estudianteId}`);
            const response = NextResponse.json({ 
                actividades: [], 
                promedio: '0.00',
                totalActividades: 0,
                actividadesCalificadas: 0
            });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log(`✅ [ACTIVIDADES] Aula encontrada: ${aula._id}`);

        // Buscar actividades de la materia
        interface ActividadProcesada {
            _id: string;
            nombre: string;
            descripcion: string;
            fechaCreacion: string;
            fechaEntrega: string | null;
            puntosMaximos: number;
            calificacion: number | null;
            observaciones: string;
            porcentaje: number;
            momento: number;
        }

        const actividades: ActividadProcesada[] = [];
        let totalPuntos = 0;
        let totalPorcentaje = 0;
        let actividadesCalificadas = 0;

        if (aula.asignaciones && Array.isArray(aula.asignaciones)) {
            for (const asignacion of aula.asignaciones) {
                if (asignacion?.materia?.id === materiaId) {
                    console.log(`📋 [ACTIVIDADES] Asignación encontrada para materia: ${materiaId}`);
                    console.log(`📋 [ACTIVIDADES] Estructura completa de asignación:`, JSON.stringify(asignacion, null, 2));
                    
                    if (asignacion.actividades && Array.isArray(asignacion.actividades)) {
                        console.log(`📋 [ACTIVIDADES] ${asignacion.actividades.length} actividades en la asignación`);
                        
                        for (let index = 0; index < asignacion.actividades.length; index++) {
                            const actividad = asignacion.actividades[index];
                            console.log(`\n--- 📝 Procesando actividad ${index + 1}: ${actividad.nombre || 'Sin nombre'} ---`);
                            console.log(`📝 [ACTIVIDAD] Datos completos:`, JSON.stringify(actividad, null, 2));
                            
                            // Buscar la calificación del estudiante
                            let calificacion: number | null = null;
                            let observaciones = '';
                            
                            console.log(`🔍 [CALIFICACION] Buscando calificación para estudiante: ${estudianteId}`);
                            
                            if (actividad.calificaciones && Array.isArray(actividad.calificaciones)) {
                                console.log(`🔍 [CALIFICACION] ${actividad.calificaciones.length} calificaciones encontradas`);
                                
                                // Log de todas las calificaciones
                                actividad.calificaciones.forEach((cal, calIndex) => {
                                    console.log(`  📊 Calificación ${calIndex + 1}:`, {
                                        alumnoId: cal.alumnoId,
                                        alumnoIdString: cal.alumnoId?.toString(),
                                        nota: cal.nota,
                                        observaciones: cal.observaciones
                                    });
                                });
                                
                                const calificacionEstudiante = actividad.calificaciones.find(
                                    (cal) => cal.alumnoId && cal.alumnoId.toString() === estudianteId
                                );
                                
                                if (calificacionEstudiante) {
                                    console.log(`✅ [CALIFICACION] Calificación encontrada:`, calificacionEstudiante);
                                    calificacion = calificacionEstudiante.nota; // Usar 'nota' en lugar de 'puntos'
                                    observaciones = calificacionEstudiante.observaciones || '';
                                    
                                    if (calificacion !== null && calificacion !== undefined) {
                                        totalPuntos += calificacion;
                                        totalPorcentaje += actividad.porcentaje || 0;
                                        actividadesCalificadas++;
                                        console.log(`📈 [ESTADISTICAS] Total puntos: ${totalPuntos}, Actividades calificadas: ${actividadesCalificadas}`);
                                    }
                                } else {
                                    console.log(`❌ [CALIFICACION] No se encontró calificación para el estudiante`);
                                }
                            } else {
                                console.log(`❌ [CALIFICACION] No hay array de calificaciones en esta actividad`);
                            }

                            const actividadProcesada = {
                                _id: actividad._id ? (typeof actividad._id === 'string' ? actividad._id : actividad._id.toString()) : new ObjectId().toString(),
                                nombre: actividad.nombre || 'Sin nombre',
                                descripcion: actividad.descripcion || '',
                                fechaCreacion: actividad.fechaCreacion || new Date().toISOString(),
                                fechaEntrega: actividad.fechaEntrega || null,
                                puntosMaximos: actividad.puntosMaximos || 20,
                                calificacion: calificacion,
                                observaciones: observaciones,
                                porcentaje: actividad.porcentaje || 0,
                                momento: actividad.momento || 1
                            };

                            console.log(`📋 [RESULTADO] Actividad procesada:`, actividadProcesada);
                            actividades.push(actividadProcesada);
                        }
                    } else {
                        console.log(`❌ [ACTIVIDADES] No hay actividades en esta asignación`);
                    }
                    break; // Solo procesar la primera asignación que coincida
                } else {
                    console.log(`⏭️ [ACTIVIDADES] Saltando asignación de materia: ${asignacion?.materia?.id || 'undefined'}`);
                }
            }
        } else {
            console.log(`❌ [ACTIVIDADES] No hay asignaciones en el aula`);
        }

        // Calcular promedio
        let promedio = '0.00';
        if (actividadesCalificadas > 0 && totalPorcentaje > 0) {
            const promedioCalculado = (totalPuntos / actividadesCalificadas);
            promedio = promedioCalculado.toFixed(2);
        }

        const elapsedTime = Date.now() - startTime;
        console.log(`🎉 [ACTIVIDADES] ${actividades.length} actividades encontradas en ${elapsedTime}ms`);

        const response = NextResponse.json({
            actividades: actividades,
            promedio: promedio,
            totalActividades: actividades.length,
            actividadesCalificadas: actividadesCalificadas,
            tiempo: elapsedTime
        });
        
        return addCorsHeaders(response, req.headers.get('origin'));
        
    } catch (error: any) {
        const elapsedTime = Date.now() - startTime;
        console.error(`❌ [ACTIVIDADES] Error después de ${elapsedTime}ms:`, error.message);
        
        const response = NextResponse.json({
            error: 'Error interno del servidor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined,
            actividades: [],
            promedio: '0.00',
            tiempo: elapsedTime
        }, { status: 500 });
        
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
