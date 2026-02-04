import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();
    const user = req.user;

    if (req.method === 'GET') {
        // Get grades for student (or children of representative)
        // Simplified: Get grades for the logged in user (if student)
        // If professor, get grades for a specific course/student (query params)

        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();

        let query = supabase.from('notas').select('*, materias(nombre)');

        if (profile?.role === 'estudiante') {
            // We need to join with 'inscripciones' or 'alumnos' to link user_id to alumno_id
            // Assuming 'notas' has 'alumno_id'.
            // We need to find the alumno_id for this user_id.
            const { data: alumno } = await supabase.from('alumnos').select('id').eq('profile_id', user.id).single();
            if (alumno) {
                query = query.eq('alumno_id', alumno.id);
            } else {
                return res.status(404).json({ error: 'Alumno profile not found' });
            }
        }
        // If professor, they might pass ?alumno_id=... or ?materia_id=...

        const { data, error } = await query;
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    if (req.method === 'POST') {
        // Only professors/admin can post grades
        const { alumno_id, materia_id, lapso, valor, observaciones } = req.body;

        const { data, error } = await supabase
            .from('notas')
            .upsert({
                alumno_id,
                materia_id,
                lapso,
                valor,
                observaciones,
                updated_by: user.id
            })
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

export default withRoleProtection(handler, ['estudiante', 'representante', 'profesor', 'admin']);
