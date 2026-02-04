import { NextResponse } from 'next/server';
import { handleCors, addCorsHeaders } from '@/lib/cors';
import { generateEntradaSalidaQrToken } from '@/lib/entradaSalidaQr';

function getRotationSeconds() {
    const raw = process.env.ENTRADA_SALIDA_QR_ROTATION_SECONDS;
    const parsed = raw ? Number(raw) : NaN;
    if (!Number.isFinite(parsed) || parsed <= 0) return 180; // 3 minutos por defecto
    return parsed;
}

function getColegioId() {
    return process.env.ENTRADA_SALIDA_QR_COLEGIO_ID || 'LAS-ACACIAS';
}

function getSecret() {
    // Fallback al service role para no bloquear entornos ya configurados
    return process.env.ENTRADA_SALIDA_QR_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

export async function GET(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    const secret = getSecret();
    if (!secret) {
        const response = NextResponse.json(
            { error: 'Falta configurar ENTRADA_SALIDA_QR_SECRET (o SUPABASE_SERVICE_ROLE_KEY)' },
            { status: 500 }
        );
        return addCorsHeaders(response, req.headers.get('origin'));
    }

    const info = generateEntradaSalidaQrToken({
        colegioId: getColegioId(),
        rotationSeconds: getRotationSeconds(),
        secret,
    });

    const response = NextResponse.json({
        ok: true,
        ...info,
    });

    return addCorsHeaders(response, req.headers.get('origin'));
}

export async function OPTIONS(req: Request) {
    return handleCors(req) || NextResponse.json({});
}

