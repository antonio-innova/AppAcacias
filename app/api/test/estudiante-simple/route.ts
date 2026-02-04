import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongoClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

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

        console.log(`🔍 [TEST] Buscando estudiante con cédula: ${cedula}`);
        
        const db = await getDatabase();
        const estudiantesCol = db.collection('estudiantes');
        
        // Búsqueda simple y directa
        const estudiante = await estudiantesCol.findOne(
            { 
                $or: [
                    { idU: cedula },
                    { cedula: cedula },
                    { idU: cedula.replace(/^0+/, '') },
                    { cedula: cedula.replace(/^0+/, '') }
                ]
            },
            { projection: { _id: 1, idU: 1, cedula: 1, nombre: 1, nombres: 1, apellido: 1, apellidos: 1 } }
        );

        const elapsedTime = Date.now() - startTime;
        
        if (!estudiante) {
            console.log(`❌ [TEST] Estudiante no encontrado en ${elapsedTime}ms`);
            const response = NextResponse.json({ 
                error: 'Estudiante no encontrado',
                cedula: cedula,
                tiempo: elapsedTime
            }, { status: 404 });
            return addCorsHeaders(response, req.headers.get('origin'));
        }

        console.log(`✅ [TEST] Estudiante encontrado en ${elapsedTime}ms:`, estudiante._id.toString());

        const response = NextResponse.json({
            success: true,
            estudiante: {
                _id: estudiante._id.toString(),
                idU: estudiante.idU,
                cedula: estudiante.cedula,
                nombre: estudiante.nombre || estudiante.nombres || '',
                apellido: estudiante.apellido || estudiante.apellidos || ''
            },
            tiempo: elapsedTime,
            timestamp: new Date().toISOString()
        });
        
        return addCorsHeaders(response, req.headers.get('origin'));
        
    } catch (error: any) {
        const elapsedTime = Date.now() - startTime;
        console.error(`❌ [TEST] Error después de ${elapsedTime}ms:`, error.message);
        
        const response = NextResponse.json({
            error: 'Error interno del servidor',
            details: error.message,
            tiempo: elapsedTime,
            timestamp: new Date().toISOString()
        }, { status: 500 });
        
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
