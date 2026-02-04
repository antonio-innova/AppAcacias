import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { nombres, apellidos, fecha_nacimiento, grado_actual, anio_escolar } = req.body;
    const user = req.user;

    const supabase = getServiceSupabase();

    try {
        // Transaction-like operations
        // 1. Create Alumno
        const { data: alumno, error: alumnoError } = await supabase
            .from('alumnos')
            .insert({
                profile_id: user.id,
                nombres,
                apellidos,
                fecha_nacimiento,
                grado_actual,
            })
            .select()
            .single();

        if (alumnoError) throw alumnoError;

        // 2. Create Inscripcion
        const { data: inscripcion, error: inscripcionError } = await supabase
            .from('inscripciones')
            .insert({
                alumno_id: alumno.id,
                anio_escolar,
                datos_personales: { nombres, apellidos },
                datos_academicos: { grado: grado_actual },
                created_by: user.id,
            })
            .select()
            .single();

        if (inscripcionError) throw inscripcionError;

        return res.status(200).json({ alumno, inscripcion });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};

export default withRoleProtection(handler, ['nuevo_alumno', 'admin', 'representante']);
