import { NextApiRequest, NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { email, personalData, academicData } = req.body;
    const supabase = getServiceSupabase();

    try {
        // 1. Create Auth User (sin contraseña por ahora)
        // Generar contraseña temporal que se cambiará después
        const tempPassword = `temp_${personalData.cedula}_${Date.now()}`;
        
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password: tempPassword,
            email_confirm: true,
            user_metadata: { 
                full_name: `${personalData.nombres} ${personalData.apellidos}`,
                temp_password: true // Marcar que necesita cambiar contraseña
            }
        });

        if (authError) throw authError;

        const userId = authData.user.id;

        // 2. Create Profile (Trigger handles this usually, but we update role here if needed)
        // The trigger 'handle_new_user' sets role to 'nuevo_alumno' by default.

        // 3. Create Alumno
        const { data: alumno, error: alumnoError } = await supabase
            .from('alumnos')
            .insert({
                profile_id: userId,
                nombres: personalData.nombres,
                apellidos: personalData.apellidos,
                fecha_nacimiento: personalData.fecha_nacimiento,
                grado_actual: academicData.grado_actual,
            })
            .select()
            .single();

        if (alumnoError) throw alumnoError;

        // 4. Create Inscripcion
        const { error: inscripcionError } = await supabase
            .from('inscripciones')
            .insert({
                alumno_id: alumno.id,
                anio_escolar: '2025-2026', // Configurable
                datos_personales: personalData,
                datos_academicos: academicData,
                created_by: userId,
                status: 'pendiente'
            });

        if (inscripcionError) throw inscripcionError;

        return res.status(200).json({ message: 'Pre-inscripción exitosa', userId });
    } catch (error: any) {
        console.error('Registration error:', error);
        return res.status(500).json({ error: error.message });
    }
}
