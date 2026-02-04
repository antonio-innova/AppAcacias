import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    // En Next.js 16, params es una Promise y debe ser await
    const { id } = await params;
    
    console.log('📥 GET /api/usuarios/[id] - Iniciando...');
    console.log('🆔 User ID solicitado:', id);

    const supabase = getServiceSupabase();

    // Buscar primero en profiles (donde está avatar_url)
    let profileData = null;
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (!profileError && profile) {
      profileData = profile;
      console.log('✅ Perfil encontrado en profiles:', profile);
    } else {
      console.log('⚠️ No se encontró en profiles, buscando en users...');
    }

    // Buscar también en users (por si hay datos adicionales)
    let userData = null;
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!userError && user) {
      userData = user;
      console.log('✅ Datos encontrados en users:', user);
    }

    // Combinar datos: priorizar profiles, luego users
    const combinedData = {
      id: id,
      nombres: profileData?.full_name?.split(' ')[0] || userData?.nombres || null,
      apellidos: profileData?.full_name?.split(' ').slice(1).join(' ') || userData?.apellidos || null,
      cedula: userData?.cedula || null,
      role: profileData?.role || userData?.role || null,
      foto_url: profileData?.avatar_url || userData?.foto_url || null,
      avatar_url: profileData?.avatar_url || userData?.avatar_url || null,
      email: profileData?.email || userData?.email || null,
      created_at: profileData?.created_at || userData?.created_at || null
    };

    console.log('📦 Datos combinados:', combinedData);

    if (!profileData && !userData) {
      const response = NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
      return addCorsHeaders(response, req.headers.get('origin'));
    }

    const response = NextResponse.json(combinedData);

    return addCorsHeaders(response, req.headers.get('origin'));

  } catch (error: any) {
    console.error('💥 Error en /api/usuarios/[id]:', error);
    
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