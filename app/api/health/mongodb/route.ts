import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongoClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

export async function GET(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const startTime = Date.now();
    
    try {
        console.log('🏥 Verificando salud de MongoDB...');
        
        // Intentar conectar con timeout corto
        const db = await getDatabase();
        const connectTime = Date.now() - startTime;
        
        // Hacer una consulta simple para verificar que funciona
        const testStartTime = Date.now();
        const result = await db.admin().ping();
        const queryTime = Date.now() - testStartTime;
        
        const totalTime = Date.now() - startTime;
        
        console.log(`✅ MongoDB saludable - Conexión: ${connectTime}ms, Ping: ${queryTime}ms, Total: ${totalTime}ms`);
        
        const response = NextResponse.json({
            status: 'healthy',
            mongodb: {
                connected: true,
                connectionTime: connectTime,
                queryTime: queryTime,
                totalTime: totalTime,
                ping: result
            },
            timestamp: new Date().toISOString()
        });
        
        return addCorsHeaders(response, req.headers.get('origin'));
        
    } catch (error: any) {
        const totalTime = Date.now() - startTime;
        console.error(`❌ MongoDB no saludable después de ${totalTime}ms:`, error.message);
        
        const response = NextResponse.json({
            status: 'unhealthy',
            mongodb: {
                connected: false,
                error: error.message,
                totalTime: totalTime,
                timeout: totalTime > 10000
            },
            timestamp: new Date().toISOString()
        }, { status: 503 });
        
        return addCorsHeaders(response, req.headers.get('origin'));
    }
}

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}
