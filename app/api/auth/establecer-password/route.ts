import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

interface EstablecerPasswordData {
  user_id?: string;
  email?: string;
  cedula?: string;
  nueva_password: string;
  confirmar_password: string;
}

export async function POST(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const body: EstablecerPasswordData = await req.json();
    console.log('🔐 Estableciendo contraseña para usuario...');
    
    // Validar datos requeridos
    if (!body.nueva_password || !body.confirmar_password) {
      return NextResponse.json({
        success: false,
        error: 'Se requieren nueva_password y confirmar_password'
      }, { status: 400 });
    }

    if (body.nueva_password !== body.confirmar_password) {
      return NextResponse.json({
        success: false,
        error: 'Las contraseñas no coinciden'
      }, { status: 400 });
    }

    if (body.nueva_password.length < 6) {
      return NextResponse.json({
        success: false,
        error: 'La contraseña debe tener al menos 6 caracteres'
      }, { status: 400 });
    }

    if (!body.user_id && !body.email && !body.cedula) {
      return NextResponse.json({
        success: false,
        error: 'Se requiere user_id, email o cedula para identificar al usuario'
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    let userId = body.user_id;

    // Si no tenemos user_id, buscarlo por email o cédula
    if (!userId) {
      if (body.email) {
        // Buscar por email en auth.users
        const { data: users, error: usersError } = await supabase.auth.admin.listUsers();
        
        if (usersError) {
          throw new Error(`Error buscando usuario por email: ${usersError.message}`);
        }

        const user = users.users.find(u => u.email === body.email);
        if (!user) {
          return NextResponse.json({
            success: false,
            error: 'Usuario no encontrado con ese email'
          }, { status: 404 });
        }
        userId = user.id;
        
      } else if (body.cedula) {
        // Buscar por cédula en inscripciones_completas
        const { data: inscripcion, error: inscripcionError } = await supabase
          .from('inscripciones_completas')
          .select('user_id')
          .eq('cedula', body.cedula)
          .single();

        if (inscripcionError || !inscripcion) {
          return NextResponse.json({
            success: false,
            error: 'Usuario no encontrado con esa cédula'
          }, { status: 404 });
        }
        userId = inscripcion.user_id;
      }
    }

    if (!userId) {
      return NextResponse.json({
        success: false,
        error: 'No se pudo identificar al usuario'
      }, { status: 400 });
    }

    // Actualizar la contraseña del usuario
    console.log('🔐 Actualizando contraseña para user_id:', userId);
    const { data: updateData, error: updateError } = await supabase.auth.admin.updateUserById(
      userId,
      {
        password: body.nueva_password,
        user_metadata: {
          temp_password: false, // Marcar que ya no es temporal
          password_set_at: new Date().toISOString()
        }
      }
    );

    if (updateError) {
      console.error('❌ Error actualizando contraseña:', updateError);
      throw new Error(`Error actualizando contraseña: ${updateError.message}`);
    }

    console.log('✅ Contraseña establecida exitosamente');

    const response = NextResponse.json({
      success: true,
      message: 'Contraseña establecida exitosamente',
      data: {
        user_id: userId,
        email: updateData.user.email,
        password_set_at: new Date().toISOString()
      }
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    console.error('❌ Error estableciendo contraseña:', error.message);
    
    const response = NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
    
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

// GET: Verificar si un usuario necesita establecer contraseña
export async function GET(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('user_id');
    const email = searchParams.get('email');
    const cedula = searchParams.get('cedula');

    if (!userId && !email && !cedula) {
      return NextResponse.json({
        success: false,
        error: 'Se requiere user_id, email o cedula'
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    let targetUserId = userId;

    // Buscar user_id si no se proporciona
    if (!targetUserId) {
      if (email) {
        const { data: users } = await supabase.auth.admin.listUsers();
        const user = users.users.find(u => u.email === email);
        if (!user) {
          return NextResponse.json({
            success: false,
            error: 'Usuario no encontrado'
          }, { status: 404 });
        }
        targetUserId = user.id;
      } else if (cedula) {
        const { data: inscripcion } = await supabase
          .from('inscripciones_completas')
          .select('user_id')
          .eq('cedula', cedula)
          .single();
        
        if (!inscripcion) {
          return NextResponse.json({
            success: false,
            error: 'Usuario no encontrado'
          }, { status: 404 });
        }
        targetUserId = inscripcion.user_id;
      }
    }

    // Obtener información del usuario
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(targetUserId!);
    
    if (userError || !userData.user) {
      return NextResponse.json({
        success: false,
        error: 'Usuario no encontrado'
      }, { status: 404 });
    }

    const needsPassword = userData.user.user_metadata?.temp_password === true;

    const response = NextResponse.json({
      success: true,
      data: {
        user_id: userData.user.id,
        email: userData.user.email,
        needs_password: needsPassword,
        temp_password: needsPassword,
        created_at: userData.user.created_at
      }
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    console.error('❌ Error verificando estado de contraseña:', error.message);
    
    const response = NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
    
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

export async function OPTIONS(req: Request) {
  return handleCors(req) || NextResponse.json({});
}
