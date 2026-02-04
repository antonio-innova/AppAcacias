import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

interface RegistroCompletoData {
  // Datos de autenticación
  email: string;
  
  // Datos personales del estudiante
  nombres: string;
  apellidos: string;
  cedula: string;
  fecha_nacimiento: string;
  telefono: string;
  direccion: string;
  
  // Datos académicos
  grado_actual: string;
  promedio_procedencia?: number;
  escuela_procedencia?: string;
  repitio_grado: boolean;
  
  // Datos del tutor/representante
  relacion_tutor: string;
  nombre_tutor: string;
  apellido_tutor: string;
  cedula_tutor: string;
  telefono_tutor: string;
  email_tutor?: string;
  direccion_tutor: string;
  ocupacion_tutor?: string;
  
  // URLs de documentos (se suben por separado)
  documentos?: {
    partida_nacimiento_url?: string;
    cedula_estudiante_url?: string;
    foto_estudiante_url?: string;
    constancia_estudio_url?: string;
    cedula_representante_url?: string;
    constancia_trabajo_url?: string;
    otros_documentos_url?: string;
  };
  
  // Datos de la cita
  fecha_cita?: string;
  hora_cita?: string;
  observaciones_cita?: string;
  
  // Datos adicionales
  datos_adicionales?: Record<string, any>;
}

export async function POST(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const startTime = Date.now();
  
  try {
    const body: RegistroCompletoData = await req.json();
    console.log('📝 Iniciando registro completo para:', body.nombres, body.apellidos);
    
    // Validar datos requeridos
    const requiredFields = [
      'email', 'nombres', 'apellidos', 'cedula', 
      'fecha_nacimiento', 'direccion', 'grado_actual',
      'relacion_tutor', 'nombre_tutor', 'apellido_tutor', 
      'cedula_tutor', 'telefono_tutor', 'direccion_tutor'
    ];
    
    const missingFields = requiredFields.filter(field => !body[field as keyof RegistroCompletoData]);
    
    if (missingFields.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Faltan campos requeridos',
        missing_fields: missingFields
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    
    // PASO 1: Verificar si la cédula ya existe
    console.log('🔍 Verificando si la cédula ya existe...');
    const { data: existingInscripcion } = await supabase
      .from('inscripciones_completas')
      .select('id, cedula, status')
      .eq('cedula', body.cedula)
      .single();
    
    if (existingInscripcion) {
      return NextResponse.json({
        success: false,
        error: 'Ya existe una inscripción con esta cédula',
        existing_status: existingInscripcion.status
      }, { status: 409 });
    }

    // PASO 2: Crear usuario en Supabase Auth (sin contraseña por ahora)
    console.log('👤 Creando usuario en Supabase Auth...');
    
    // Generar contraseña temporal que se cambiará después
    const tempPassword = `temp_${body.cedula}_${Date.now()}`;
    
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: body.email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { 
        full_name: `${body.nombres} ${body.apellidos}`,
        role: 'nuevo_alumno',
        temp_password: true // Marcar que necesita cambiar contraseña
      }
    });

    if (authError) {
      console.error('❌ Error creando usuario:', authError);
      throw new Error(`Error creando usuario: ${authError.message}`);
    }

    const userId = authData.user.id;
    console.log('✅ Usuario creado con ID:', userId);

    // PASO 3: Crear perfil del usuario
    console.log('📋 Creando perfil del usuario...');
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        nombres: body.nombres,
        apellidos: body.apellidos,
        email: body.email,
        role: 'nuevo_alumno',
        cedula: body.cedula,
        telefono: body.telefono
      });

    if (profileError) {
      console.error('❌ Error creando perfil:', profileError);
      // No es crítico, el trigger debería manejarlo
    }

    // PASO 4: Crear inscripción completa
    console.log('📝 Creando inscripción completa...');
    const inscripcionData = {
      user_id: userId,
      status: 'pendiente' as const,
      
      // Datos personales
      nombres: body.nombres,
      apellidos: body.apellidos,
      cedula: body.cedula,
      fecha_nacimiento: body.fecha_nacimiento,
      telefono: body.telefono,
      direccion: body.direccion,
      email: body.email,
      
      // Datos académicos
      grado_actual: body.grado_actual,
      promedio_procedencia: body.promedio_procedencia,
      escuela_procedencia: body.escuela_procedencia,
      repitio_grado: body.repitio_grado || false,
      
      // Datos del tutor
      relacion_tutor: body.relacion_tutor,
      nombre_tutor: body.nombre_tutor,
      apellido_tutor: body.apellido_tutor,
      cedula_tutor: body.cedula_tutor,
      telefono_tutor: body.telefono_tutor,
      email_tutor: body.email_tutor,
      direccion_tutor: body.direccion_tutor,
      ocupacion_tutor: body.ocupacion_tutor,
      
      // Documentos (si se proporcionan)
      ...(body.documentos || {}),
      
      // Datos de la cita (si se proporcionan)
      fecha_cita: body.fecha_cita,
      hora_cita: body.hora_cita,
      observaciones_cita: body.observaciones_cita,
      
      // Datos adicionales
      datos_adicionales: body.datos_adicionales || {},
      
      // Auditoría
      created_by: userId
    };

    const { data: inscripcion, error: inscripcionError } = await supabase
      .from('inscripciones_completas')
      .insert(inscripcionData)
      .select()
      .single();

    if (inscripcionError) {
      console.error('❌ Error creando inscripción:', inscripcionError);
      
      // Limpiar usuario creado si falla la inscripción
      try {
        await supabase.auth.admin.deleteUser(userId);
      } catch (cleanupError) {
        console.error('❌ Error limpiando usuario:', cleanupError);
      }
      
      throw new Error(`Error creando inscripción: ${inscripcionError.message}`);
    }

    const elapsedTime = Date.now() - startTime;
    console.log(`✅ Registro completo exitoso en ${elapsedTime}ms`);

    const response = NextResponse.json({
      success: true,
      message: 'Inscripción registrada exitosamente',
      data: {
        inscripcion_id: inscripcion.id,
        user_id: userId,
        status: inscripcion.status,
        next_steps: [
          'Subir documentos requeridos',
          'Programar cita de entrevista',
          'Esperar aprobación'
        ]
      },
      tiempo: elapsedTime
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    const elapsedTime = Date.now() - startTime;
    console.error(`❌ Error en registro completo después de ${elapsedTime}ms:`, error.message);
    
    const response = NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      tiempo: elapsedTime
    }, { status: 500 });
    
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

// GET: Obtener inscripción por ID o cédula
export async function GET(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const { searchParams } = new URL(req.url);
    const inscripcionId = searchParams.get('id');
    const cedula = searchParams.get('cedula');
    const userId = searchParams.get('user_id');

    if (!inscripcionId && !cedula && !userId) {
      return NextResponse.json({
        success: false,
        error: 'Se requiere id, cedula o user_id'
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    
    let query = supabase
      .from('inscripciones_completas')
      .select('*');

    if (inscripcionId) {
      query = query.eq('id', inscripcionId);
    } else if (cedula) {
      query = query.eq('cedula', cedula);
    } else if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data: inscripcion, error } = await query.single();

    if (error) {
      return NextResponse.json({
        success: false,
        error: 'Inscripción no encontrada'
      }, { status: 404 });
    }

    const response = NextResponse.json({
      success: true,
      data: inscripcion
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    console.error('❌ Error obteniendo inscripción:', error.message);
    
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
