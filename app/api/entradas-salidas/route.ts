import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';
import { verifyEntradaSalidaQrToken } from '@/lib/entradaSalidaQr';

function getRotationSeconds() {
  const raw = process.env.ENTRADA_SALIDA_QR_ROTATION_SECONDS;
  const parsed = raw ? Number(raw) : NaN;
  if (!Number.isFinite(parsed) || parsed <= 0) return 180;
  return parsed;
}

function getColegioId() {
  return process.env.ENTRADA_SALIDA_QR_COLEGIO_ID || 'LAS-ACACIAS';
}

function getSecret() {
  return process.env.ENTRADA_SALIDA_QR_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

export async function POST(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const body = await req.json();
    const { qrValue, colegioId, userId, nombres, apellidos, cedula, role } = body;

    if (!qrValue || !colegioId || !userId) {
      const response = NextResponse.json({ error: 'Faltan datos requeridos' }, { status: 400 });
      return addCorsHeaders(response, req.headers.get('origin'));
    }

    const supabase = getServiceSupabase();

    // Si es QR dinámico (ES1.*), validar firma y expiración
    let colegioFinal = colegioId;
    let qrIssuedAtIso: string | null = null;
    let qrExpiresAtIso: string | null = null;

    if (typeof qrValue === 'string' && qrValue.startsWith('ES1.')) {
      const secret = getSecret();
      if (!secret) {
        const response = NextResponse.json({ error: 'Falta configurar el secreto del QR dinámico' }, { status: 500 });
        return addCorsHeaders(response, req.headers.get('origin'));
      }

      const verify = verifyEntradaSalidaQrToken(qrValue, {
        colegioId: getColegioId(),
        rotationSeconds: getRotationSeconds(),
        secret,
      });

      if (!verify.ok || !verify.info) {
        const response = NextResponse.json({ error: verify.error || 'QR inválido' }, { status: 401 });
        return addCorsHeaders(response, req.headers.get('origin'));
      }

      colegioFinal = verify.info.colegioId;
      qrIssuedAtIso = verify.info.issuedAtIso;
      qrExpiresAtIso = verify.info.expiresAtIso;
    }

    // Para QR dinámico, priorizamos datos del perfil real del usuario
    let nombresFinal = nombres || '';
    let apellidosFinal = apellidos || '';
    let cedulaFinal = cedula || '';
    let roleFinal = role || '';

    if (typeof qrValue === 'string' && qrValue.startsWith('ES1.')) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('nombres, apellidos, cedula, role')
        .eq('id', userId)
        .maybeSingle();

      if (profileData) {
        nombresFinal = (profileData as any).nombres || nombresFinal;
        apellidosFinal = (profileData as any).apellidos || apellidosFinal;
        cedulaFinal = (profileData as any).cedula || cedulaFinal;
        roleFinal = (profileData as any).role || roleFinal;
      }
    }

    // Obtener la fecha actual (solo fecha, sin hora)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0]; // Formato: YYYY-MM-DD

    // Buscar el último registro del usuario para hoy
    const { data: existingRecords, error: queryError } = await supabase
      .from('entradas_salidas')
      .select('accion')
      .eq('user_id', userId)
      .eq('fecha', todayStr)
      .eq('colegio_id', colegioId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (queryError) {
      console.error('❌ Error al buscar registros existentes:', queryError);
      throw queryError;
    }

    // Determinar si es entrada o salida
    let accion: 'entrada' | 'salida';
    let message: string;

    if (!existingRecords) {
      // No hay registros hoy, es una entrada
      accion = 'entrada';
      message = 'Entrada registrada con éxito.';
    } else {
      if (existingRecords.accion === 'salida') {
        // La última acción fue salida, ahora es entrada
        accion = 'entrada';
        message = 'Entrada registrada con éxito.';
      } else {
        // La última acción fue entrada, ahora es salida
        accion = 'salida';
        message = 'Salida registrada con éxito.';
      }
    }

    // Insertar el nuevo registro
    const { data: newRecord, error: insertError } = await supabase
      .from('entradas_salidas')
      .insert({
        user_id: userId,
        nombres: nombresFinal,
        apellidos: apellidosFinal,
        cedula: cedulaFinal,
        role: roleFinal,
        colegio_id: colegioFinal,
        qr_value: qrValue,
        accion: accion,
        fecha: todayStr,
        hora: new Date().toTimeString().split(' ')[0], // Formato: HH:MM:SS
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error al insertar registro:', insertError);
      throw insertError;
    }

    const response = NextResponse.json({
      ok: true,
      accion,
      message,
      registro: {
        _id: newRecord.id,
        nombres: newRecord.nombres,
        apellidos: newRecord.apellidos,
        cedula: newRecord.cedula,
        role: newRecord.role,
        colegioId: newRecord.colegio_id,
        accion: newRecord.accion,
        createdAt: newRecord.created_at,
        qrIssuedAt: qrIssuedAtIso,
        qrExpiresAt: qrExpiresAtIso,
      },
    });
    return addCorsHeaders(response, req.headers.get('origin'));
  } catch (error: any) {
    console.error('Error en /api/entradas-salidas:', error);
    const response = NextResponse.json(
      { error: 'Error interno del servidor', details: error.message },
      { status: 500 }
    );
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

export async function GET(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get('date');
    const limit = parseInt(searchParams.get('limit') || '200');

    const supabase = getServiceSupabase();

    let query = supabase
      .from('entradas_salidas')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    // Filtrar por fecha si se proporciona
    if (dateParam) {
      let dateStr = dateParam.trim();
      
      // Validar formato YYYY-MM-DD
      if (!dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        // Intentar convertir si viene en otro formato
        if (dateParam.includes('/')) {
          const parts = dateParam.split('/');
          if (parts.length === 3) {
            dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
          }
        } else {
          const dateObj = new Date(dateParam + 'T12:00:00');
          const year = dateObj.getFullYear();
          const month = String(dateObj.getMonth() + 1).padStart(2, '0');
          const day = String(dateObj.getDate()).padStart(2, '0');
          dateStr = `${year}-${month}-${day}`;
        }
      }
      
      query = query.eq('fecha', dateStr);
    }
    
    const { data: registros, error } = await query;

    if (error) {
      console.error('❌ Error en consulta Supabase:', error.message);
      throw error;
    }

    // Devolver los datos en el formato que espera la página
    const registrosFormateados = (registros || []).map((reg: any) => ({
      id: reg.id,
      user_id: reg.user_id,
      colegio_id: reg.colegio_id,
      qr_value: reg.qr_value,
      accion: reg.accion,
      nombres: reg.nombres || '',
      apellidos: reg.apellidos || '',
      cedula: reg.cedula || '',
      role: reg.role || '',
      fecha: reg.fecha,
      hora: reg.hora,
      created_at: reg.created_at,
    }));

    const elapsedTime = Date.now() - startTime;
    console.log(`✅ GET /api/entradas-salidas: ${registrosFormateados.length} registros en ${elapsedTime}ms`);

    const response = NextResponse.json({ registros: registrosFormateados });
    return addCorsHeaders(response, req.headers.get('origin'));
  } catch (error: any) {
    const elapsedTime = Date.now() - startTime;
    console.error(`❌ Error en /api/entradas-salidas GET (${elapsedTime}ms):`, error.message);
    
    const errorResponse = {
      error: 'Error interno del servidor',
      details: error.message,
      timestamp: new Date().toISOString()
    };
    
    const response = NextResponse.json(errorResponse, { status: 500 });
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

export async function OPTIONS(req: Request) {
  return handleCors(req) || NextResponse.json({});
}