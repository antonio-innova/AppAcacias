import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import { handleCors, addCorsHeaders } from '@/lib/cors';

export async function POST(req: Request) {
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    try {
        const body = await req.json();
        const { user_id, password, inscripcion_id } = body;

        if (!user_id || !password || !inscripcion_id) {
            return NextResponse.json({
                success: false,
                error: 'Faltan parámetros requeridos: user_id, password, inscripcion_id'
            }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({
                success: false,
                error: 'La contraseña debe tener al menos 6 caracteres'
            }, { status: 400 });
        }

        const supabase = getServiceSupabase();

        // 1. Actualizar la contraseña del usuario en Supabase Auth
        console.log('🔐 Actualizando contraseña para usuario:', user_id);
        const { error: updateError } = await supabase.auth.admin.updateUserById(
            user_id,
            { password: password }
        );

        if (updateError) {
            console.error('❌ Error actualizando contraseña:', updateError);
            return NextResponse.json({
                success: false,
                error: 'Error al actualizar la contraseña',
                details: updateError.message
            }, { status: 500 });
        }

        // 2. Actualizar el status de la inscripción a 'aprobada'
        console.log('✅ Actualizando status de inscripción:', inscripcion_id);
        const { error: statusError } = await supabase
            .from('inscripciones_completas')
            .update({ status: 'aprobada' })
            .eq('id', inscripcion_id);

        if (statusError) {
            console.error('❌ Error actualizando status:', statusError);
            return NextResponse.json({
                success: false,
                error: 'Error al actualizar el status de la inscripción',
                details: statusError.message
            }, { status: 500 });
        }

        // 3. Obtener los datos completos de la inscripción
        console.log('📋 Obteniendo datos de la inscripción:', inscripcion_id);
        const { data: inscripcionData, error: inscripcionDataError } = await supabase
            .from('inscripciones_completas')
            .select('*')
            .eq('id', inscripcion_id)
            .single();

        if (inscripcionDataError) {
            console.error('❌ Error obteniendo datos de inscripción:', inscripcionDataError);
            return NextResponse.json({
                success: false,
                error: 'Error al obtener datos de la inscripción',
                details: inscripcionDataError.message
            }, { status: 500 });
        }

        // 4. Verificar si ya existe un alumno con este profile_id
        const { data: alumnoExistente } = await supabase
            .from('alumnos')
            .select('id')
            .eq('profile_id', user_id)
            .single();

        let alumnoId;

        // Preparar datos para alumnos - SOLO los campos básicos que existen según la migración inicial
        // Columnas existentes: id, profile_id, nombres, apellidos, fecha_nacimiento, grado_actual, created_at, updated_at
        const datosAlumno: any = {
            profile_id: user_id,
            nombres: inscripcionData.nombres,
            apellidos: inscripcionData.apellidos,
            fecha_nacimiento: inscripcionData.fecha_nacimiento || null,
            grado_actual: inscripcionData.grado_actual || null,
            estado: true, // true = alumno regular activo, false = necesita renovar inscripción
        };
        
        if (alumnoExistente) {
            // Si ya existe, actualizar los datos
            console.log('🔄 Actualizando alumno existente:', alumnoExistente.id);
            // Remover profile_id del update (no se actualiza)
            const { profile_id, ...datosUpdate } = datosAlumno;
            datosUpdate.updated_at = new Date().toISOString();
            
            const { data: alumnoActualizado, error: updateAlumnoError } = await supabase
                .from('alumnos')
                .update(datosUpdate)
                .eq('id', alumnoExistente.id)
                .select()
                .single();

            if (updateAlumnoError) {
                console.error('❌ Error actualizando alumno:', updateAlumnoError);
                return NextResponse.json({
                    success: false,
                    error: 'Error al actualizar datos del alumno',
                    details: updateAlumnoError.message
                }, { status: 500 });
            }

            alumnoId = alumnoActualizado.id;
            console.log('✅ Alumno actualizado con estado activo (true)');
        } else {
            // Si no existe, crear nuevo alumno con todos los datos
            console.log('➕ Creando nuevo alumno con todos los datos');
            const { data: nuevoAlumno, error: createAlumnoError } = await supabase
                .from('alumnos')
                .insert(datosAlumno)
                .select()
                .single();

            if (createAlumnoError) {
                console.error('❌ Error creando alumno:', createAlumnoError);
                return NextResponse.json({
                    success: false,
                    error: 'Error al crear registro del alumno',
                    details: createAlumnoError.message
                }, { status: 500 });
            }

            alumnoId = nuevoAlumno.id;
            console.log('✅ Alumno creado con ID:', alumnoId, 'con estado activo (true)');
        }

        // 5. Actualizar el perfil para cambiar el role de 'nuevo_alumno' a 'alumno'
        console.log('👤 Actualizando perfil del usuario:', user_id);
        const { error: profileError } = await supabase
            .from('profiles')
            .update({ 
                role: 'alumno', // Cambiar de 'nuevo_alumno' a 'alumno'
                nombres: inscripcionData.nombres,
                apellidos: inscripcionData.apellidos,
                email: inscripcionData.email,
            })
            .eq('id', user_id);

        if (profileError) {
            console.warn('⚠️ Error actualizando perfil (no crítico):', profileError);
            // No es crítico, continuamos
        }

        console.log('✅ Usuario y contraseña creados exitosamente. Alumno transferido.');

        const response = NextResponse.json({
            success: true,
            message: 'Usuario y contraseña creados exitosamente. La inscripción ha sido aprobada y el alumno está activo para el sistema.',
            data: {
                user_id,
                inscripcion_id,
                alumno_id: alumnoId,
                status: 'aprobada'
            }
        });

        return addCorsHeaders(response, req.headers.get('origin'));

    } catch (error: any) {
        console.error('❌ Error en crear-usuario-password:', error);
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

