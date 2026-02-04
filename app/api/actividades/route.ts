import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongoClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

// GET /api/actividades?materiaId=...&estudianteId=...
export async function GET(req: Request) {
    // Manejar CORS preflight
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    try {
        const { searchParams } = new URL(req.url);
        const materiaId = searchParams.get('materiaId');
        const estudianteId = searchParams.get('estudianteId');

        if (!materiaId || !estudianteId) {
            const response = NextResponse.json({ error: 'Faltan parámetros materiaId o estudianteId' }, { status: 400 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log('Buscando actividades para materia:', materiaId, 'estudiante:', estudianteId);

        const db = await getDatabase();
        const aulasCol = db.collection('aulas');

        const estudianteObjId = new ObjectId(estudianteId);
        const estudianteIdStr = estudianteId;

        // Buscar el aula que contiene al estudiante
        const aula = await aulasCol.findOne({
            'alumnos._id': estudianteObjId
        });

        if (!aula) {
            console.log('No se encontró aula para el estudiante');
            const response = NextResponse.json({ 
                actividades: [], 
                promedio: '0.00',
                totalActividades: 0,
                actividadesCalificadas: 0
            });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log('Aula encontrada:', aula._id.toString());

        // Buscar las asignaciones de esta materia
        const asignaciones = aula.asignaciones || [];
        let todasLasActividades: any[] = [];

        asignaciones.forEach((asignacion: any) => {
            // Verificar si la asignación es de la materia solicitada
            const asignacionMateriaId = asignacion.materia?.id || '';
            
            if (asignacionMateriaId === materiaId) {
                console.log('Asignación encontrada para materia:', materiaId);
                // Obtener las actividades de esta asignación
                const actividades = asignacion.actividades || [];
                
                actividades.forEach((actividad: any, actIndex: number) => {
                    console.log(`\n--- Procesando actividad ${actIndex + 1}: ${actividad.nombre} ---`);
                    console.log('Datos completos de la actividad:', JSON.stringify(actividad, null, 2));
                    
                    let nota: number | null = null;
                    let notaMaxima: number = 20; // Por defecto en Venezuela
                    let estado = 'pendiente';
                    let observaciones = '';

                    // Opción 1: Las notas están directamente en la actividad
                    if (actividad.nota !== undefined && actividad.nota !== null) {
                        console.log('✅ Nota encontrada directamente en actividad:', actividad.nota);
                        const rawNota = actividad.nota;
                        nota = typeof rawNota === 'number' ? rawNota : parseFloat(rawNota);
                        if (!Number.isNaN(nota)) {
                            estado = 'calificado';
                            observaciones = actividad.observaciones || '';
                            
                            // Obtener nota máxima
                            if (actividad.notaMaxima) {
                                const rawMax = actividad.notaMaxima;
                                const parsedMax = typeof rawMax === 'number' ? rawMax : parseFloat(rawMax);
                                if (!Number.isNaN(parsedMax) && parsedMax > 0) {
                                    notaMaxima = parsedMax;
                                }
                            }
                        } else {
                            nota = null;
                        }
                    } 
                    // Opción 2: Las notas están en un array de calificaciones
                    else {
                        console.log('Buscando en calificaciones...');
                        const calificaciones = actividad.calificaciones || [];
                        console.log(`Calificaciones encontradas: ${calificaciones.length}`);
                        
                        const calificacionEstudiante = calificaciones.find((cal: any) => {
                            const calAlumnoId = cal.alumnoId;
                            
                            if (calAlumnoId && typeof calAlumnoId === 'object' && calAlumnoId.toString) {
                                return calAlumnoId.toString() === estudianteIdStr;
                            }
                            
                            if (typeof calAlumnoId === 'string') {
                                return calAlumnoId === estudianteIdStr;
                            }
                            
                            return false;
                        });

                        if (calificacionEstudiante) {
                            console.log('✅ Calificación encontrada:', calificacionEstudiante);
                            const rawNota = calificacionEstudiante.nota;
                            nota = typeof rawNota === 'number' ? rawNota : parseFloat(rawNota);
                            if (!Number.isNaN(nota)) {
                                estado = 'calificado';
                                observaciones = calificacionEstudiante.observaciones || '';
                                
                                if (calificacionEstudiante.notaMaxima) {
                                    const rawMax = calificacionEstudiante.notaMaxima;
                                    const parsedMax = typeof rawMax === 'number' ? rawMax : parseFloat(rawMax);
                                    if (!Number.isNaN(parsedMax) && parsedMax > 0) {
                                        notaMaxima = parsedMax;
                                    }
                                }
                            } else {
                                nota = null;
                            }
                        } else {
                            console.log('❌ No se encontró calificación para el estudiante');
                        }
                    }

                    console.log(`Resultado final - Nota: ${nota}, NotaMax: ${notaMaxima}, Estado: ${estado}`);

                    // Construir el objeto de actividad
                    todasLasActividades.push({
                        _id: actividad._id?.toString() || `act_${actIndex}`,
                        nombre: actividad.nombre || 'Sin nombre',
                        tipo: actividad.tipo || 'Actividad',
                        descripcion: actividad.descripcion || '',
                        nota: nota !== null ? nota : 0,
                        notaMaxima: notaMaxima,
                        fecha: actividad.fecha || new Date().toISOString(),
                        fechaEntrega: actividad.fechaEntrega || null,
                        estado: estado,
                        observaciones: observaciones,
                        porcentaje: actividad.porcentaje || 0,
                        momento: actividad.momento || 0
                    });
                });
            }
        });

        console.log('Total de actividades encontradas:', todasLasActividades.length);

        // Ordenar por fecha (más reciente primero)
        todasLasActividades.sort((a, b) => {
            return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
        });

        // Calcular el promedio solo de las actividades calificadas
        const actividadesCalificadas = todasLasActividades.filter(a => a.estado === 'calificado' && a.nota !== null);
        
        let promedio = '0.00';
        if (actividadesCalificadas.length > 0) {
            // Calcular promedio ponderado si hay porcentajes, o promedio simple
            const tienePorcentajes = actividadesCalificadas.some(a => a.porcentaje > 0);
            
            if (tienePorcentajes) {
                // Promedio ponderado: convertir cada nota a escala de 20 y aplicar porcentaje
                let sumaNotas = 0;
                let sumaPorcentajes = 0;
                
                actividadesCalificadas.forEach(a => {
                    const notaEn20 = (a.nota / a.notaMaxima) * 20;
                    const peso = a.porcentaje || 0;
                    sumaNotas += notaEn20 * (peso / 100);
                    sumaPorcentajes += peso;
                });
                
                if (sumaPorcentajes > 0) {
                    promedio = (sumaNotas / (sumaPorcentajes / 100)).toFixed(2);
                } else {
                    // Si no hay porcentajes válidos, usar promedio simple
                    const suma = actividadesCalificadas.reduce((sum, a) => {
                        return sum + (a.nota / a.notaMaxima) * 20;
                    }, 0);
                    promedio = (suma / actividadesCalificadas.length).toFixed(2);
                }
            } else {
                // Promedio simple: convertir todas las notas a escala de 20
                const suma = actividadesCalificadas.reduce((sum, a) => {
                    return sum + (a.nota / a.notaMaxima) * 20;
                }, 0);
                promedio = (suma / actividadesCalificadas.length).toFixed(2);
            }
        }

        const response = NextResponse.json({
            actividades: todasLasActividades,
            promedio: promedio,
            totalActividades: todasLasActividades.length,
            actividadesCalificadas: actividadesCalificadas.length
        });
        return addCorsHeaders(response, req.headers.get('origin'));
    } catch (error: any) {
        console.error('Error en /api/actividades:', error);
        const response = NextResponse.json({ 
            error: 'Error interno del servidor', 
            details: error.message 
        }, { status: 500 });
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

// Manejar OPTIONS para CORS preflight
export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
