import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

// Tipos de documentos permitidos
const TIPOS_DOCUMENTOS = [
  'partida_nacimiento',
  'cedula_estudiante', 
  'foto_estudiante',
  'cedula_representante',
  'constancia_trabajo',
  'otros_documentos'
] as const;

type TipoDocumento = typeof TIPOS_DOCUMENTOS[number];

// Configuración de archivos
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png', 
  'image/webp',
  'application/pdf'
];

export async function POST(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const formData = await req.formData();
    const inscripcionId = formData.get('inscripcion_id') as string;
    const tipoDocumento = formData.get('tipo_documento') as TipoDocumento;
    const archivo = formData.get('archivo') as File;

    // Validaciones
    if (!inscripcionId || !tipoDocumento || !archivo) {
      return NextResponse.json({
        success: false,
        error: 'Faltan parámetros requeridos: inscripcion_id, tipo_documento, archivo'
      }, { status: 400 });
    }

    if (!TIPOS_DOCUMENTOS.includes(tipoDocumento)) {
      return NextResponse.json({
        success: false,
        error: 'Tipo de documento no válido',
        tipos_permitidos: TIPOS_DOCUMENTOS
      }, { status: 400 });
    }

    if (archivo.size > MAX_FILE_SIZE) {
      return NextResponse.json({
        success: false,
        error: `Archivo muy grande. Máximo permitido: ${MAX_FILE_SIZE / 1024 / 1024}MB`
      }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(archivo.type)) {
      return NextResponse.json({
        success: false,
        error: 'Tipo de archivo no permitido',
        tipos_permitidos: ALLOWED_TYPES
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    // Verificar que la inscripción existe y obtener datos del estudiante
    const { data: inscripcion, error: inscripcionError } = await supabase
      .from('inscripciones_completas')
      .select('id, user_id, nombres, apellidos, cedula')
      .eq('id', inscripcionId)
      .single();

    if (inscripcionError || !inscripcion) {
      return NextResponse.json({
        success: false,
        error: 'Inscripción no encontrada'
      }, { status: 404 });
    }

    console.log('📁 Convirtiendo archivo a base64:', {
      nombre: archivo.name,
      tamaño: archivo.size,
      tipo: archivo.type,
      tipo_documento: tipoDocumento
    });

    // Convertir File a base64
    const arrayBuffer = await archivo.arrayBuffer();
    const base64String = Buffer.from(arrayBuffer).toString('base64');
    
    // Crear el string base64 con el prefijo de tipo MIME
    const base64Data = `data:${archivo.type};base64,${base64String}`;
    
    console.log('✅ Base64 generado:', {
      tamaño_base64: base64Data.length,
      prefijo: base64Data.substring(0, 30) + '...'
    });

    // Actualizar la inscripción con el base64 del documento
    // Los campos en la BD son: partida_nacimiento_url, foto_estudiante_url, etc.
    // Pero ahora guardaremos base64 en lugar de URL
    const campoUrl = `${tipoDocumento}_url`;
    console.log('💾 Guardando en campo:', campoUrl);
    
    const { data: updateData, error: updateError } = await supabase
      .from('inscripciones_completas')
      .update({
        [campoUrl]: base64Data,
        updated_at: new Date().toISOString()
      })
      .eq('id', inscripcionId)
      .select('id');

    if (updateError) {
      console.error('❌ Error actualizando inscripción:', {
        error: updateError,
        message: updateError.message,
        details: updateError.details,
        hint: updateError.hint,
        code: updateError.code
      });
      return NextResponse.json({
        success: false,
        error: 'Error guardando documento en base de datos',
        details: updateError.message,
        hint: updateError.hint
      }, { status: 500 });
    }
    
    if (!updateData || updateData.length === 0) {
      console.error('❌ No se actualizó ningún registro');
      return NextResponse.json({
        success: false,
        error: 'No se pudo actualizar la inscripción. Verifica que el ID sea correcto.'
      }, { status: 404 });
    }
    
    console.log('✅ Registro actualizado:', updateData[0].id);

    // Verificar si todos los documentos requeridos están completos
    const { data: inscripcionActualizada } = await supabase
      .from('inscripciones_completas')
      .select('partida_nacimiento_url, foto_estudiante_url, cedula_representante_url, status')
      .eq('id', inscripcionId)
      .single();

    let nuevoStatus = inscripcionActualizada?.status;
    const documentosRequeridos = [
      inscripcionActualizada?.partida_nacimiento_url,
      inscripcionActualizada?.foto_estudiante_url,
      inscripcionActualizada?.cedula_representante_url
    ];

    const documentosCompletos = documentosRequeridos.every(doc => doc !== null && doc !== '');
    
    // Si todos los documentos están completos y el status es 'pendiente', cambiar a 'en_revision'
    if (documentosCompletos && inscripcionActualizada?.status === 'pendiente') {
      nuevoStatus = 'en_revision';
      await supabase
        .from('inscripciones_completas')
        .update({ status: nuevoStatus })
        .eq('id', inscripcionId);
    }

    console.log('✅ Documento guardado exitosamente en base64:', tipoDocumento);

    const response = NextResponse.json({
      success: true,
      message: 'Documento guardado exitosamente',
      data: {
        tipo_documento: tipoDocumento,
        nombre_archivo: archivo.name,
        tamaño: archivo.size,
        tipo: archivo.type,
        documentos_completos: documentosCompletos,
        nuevo_status: nuevoStatus
      }
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    console.error('❌ Error en subida de documento:', error.message);
    
    const response = NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
    
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

// GET: Obtener documentos de una inscripción
export async function GET(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const { searchParams } = new URL(req.url);
    const inscripcionId = searchParams.get('inscripcion_id');

    if (!inscripcionId) {
      return NextResponse.json({
        success: false,
        error: 'Se requiere inscripcion_id'
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    
    const { data: inscripcion, error } = await supabase
      .from('inscripciones_completas')
      .select(`
        id,
        nombres,
        apellidos,
        cedula,
        partida_nacimiento_url,
        cedula_estudiante_url,
        foto_estudiante_url,
        cedula_representante_url,
        constancia_trabajo_url,
        otros_documentos_url
      `)
      .eq('id', inscripcionId)
      .single();

    if (error || !inscripcion) {
      return NextResponse.json({
        success: false,
        error: 'Inscripción no encontrada'
      }, { status: 404 });
    }

    // Organizar documentos por tipo
    // Los campos ahora contienen base64 en lugar de URLs
    const documentos = {
      requeridos: {
        partida_nacimiento: {
          nombre: 'Partida de Nacimiento',
          base64: inscripcion.partida_nacimiento_url, // Ahora contiene base64
          subido: !!(inscripcion.partida_nacimiento_url && inscripcion.partida_nacimiento_url !== '')
        },
        foto_estudiante: {
          nombre: 'Foto tipo Carnet',
          base64: inscripcion.foto_estudiante_url, // Ahora contiene base64
          subido: !!(inscripcion.foto_estudiante_url && inscripcion.foto_estudiante_url !== '')
        },
        cedula_representante: {
          nombre: 'Cédula del Representante',
          base64: inscripcion.cedula_representante_url, // Ahora contiene base64
          subido: !!(inscripcion.cedula_representante_url && inscripcion.cedula_representante_url !== '')
        }
      },
      opcionales: {
        cedula_estudiante: {
          nombre: 'Cédula del Estudiante',
          base64: inscripcion.cedula_estudiante_url, // Ahora contiene base64
          subido: !!(inscripcion.cedula_estudiante_url && inscripcion.cedula_estudiante_url !== '')
        },
        constancia_trabajo: {
          nombre: 'Constancia de Trabajo',
          base64: inscripcion.constancia_trabajo_url, // Ahora contiene base64
          subido: !!(inscripcion.constancia_trabajo_url && inscripcion.constancia_trabajo_url !== '')
        },
        otros_documentos: {
          nombre: 'Otros Documentos',
          base64: inscripcion.otros_documentos_url, // Ahora contiene base64
          subido: !!(inscripcion.otros_documentos_url && inscripcion.otros_documentos_url !== '')
        }
      }
    };

    // Calcular progreso
    const requeridosSubidos = Object.values(documentos.requeridos).filter(doc => doc.subido).length;
    const totalRequeridos = Object.keys(documentos.requeridos).length;
    const progreso = Math.round((requeridosSubidos / totalRequeridos) * 100);

    const response = NextResponse.json({
      success: true,
      data: {
        estudiante: {
          nombres: inscripcion.nombres,
          apellidos: inscripcion.apellidos,
          cedula: inscripcion.cedula
        },
        documentos,
        progreso: {
          requeridos_subidos: requeridosSubidos,
          total_requeridos: totalRequeridos,
          porcentaje: progreso,
          completo: requeridosSubidos === totalRequeridos
        }
      }
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    console.error('❌ Error obteniendo documentos:', error.message);
    
    const response = NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
    
    return addCorsHeaders(response, req.headers.get('origin'));
  }
}

// DELETE: Eliminar un documento
export async function DELETE(req: Request) {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const { searchParams } = new URL(req.url);
    const inscripcionId = searchParams.get('inscripcion_id');
    const tipoDocumento = searchParams.get('tipo_documento') as TipoDocumento;

    if (!inscripcionId || !tipoDocumento) {
      return NextResponse.json({
        success: false,
        error: 'Se requiere inscripcion_id y tipo_documento'
      }, { status: 400 });
    }

    if (!TIPOS_DOCUMENTOS.includes(tipoDocumento)) {
      return NextResponse.json({
        success: false,
        error: 'Tipo de documento no válido'
      }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    // Obtener el documento actual (ahora es base64)
    const campoUrl = `${tipoDocumento}_url`;
    const { data: inscripcion, error: inscripcionError } = await supabase
      .from('inscripciones_completas')
      .select(`id, cedula, ${campoUrl}`)
      .eq('id', inscripcionId)
      .single();

    if (inscripcionError || !inscripcion) {
      return NextResponse.json({
        success: false,
        error: 'Inscripción no encontrada'
      }, { status: 404 });
    }

    const documentoBase64 = inscripcion[campoUrl as keyof typeof inscripcion] as string;
    
    if (!documentoBase64 || documentoBase64 === '') {
      return NextResponse.json({
        success: false,
        error: 'No hay documento para eliminar'
      }, { status: 404 });
    }

    // Actualizar inscripción para remover el base64 (establecer a null)
    const { error: updateError } = await supabase
      .from('inscripciones_completas')
      .update({
        [campoUrl]: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', inscripcionId);

    if (updateError) {
      return NextResponse.json({
        success: false,
        error: 'Error eliminando documento',
        details: updateError.message
      }, { status: 500 });
    }

    console.log('✅ Documento eliminado exitosamente:', tipoDocumento);

    const response = NextResponse.json({
      success: true,
      message: 'Documento eliminado exitosamente',
      data: {
        tipo_documento: tipoDocumento
      }
    });

    return addCorsHeaders(response, req.headers.get('origin'));
    
  } catch (error: any) {
    console.error('❌ Error eliminando documento:', error.message);
    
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
