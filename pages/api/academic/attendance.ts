import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();
    const user = req.user;

    if (req.method === 'GET') {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();

        let query = supabase.from('asistencias').select('*');

        if (profile?.role === 'estudiante') {
            const { data: alumno } = await supabase.from('alumnos').select('id').eq('profile_id', user.id).single();
            if (alumno) {
                query = query.eq('alumno_id', alumno.id);
            }
        }

        const { data, error } = await query;
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    if (req.method === 'POST') {
        const { alumno_id, fecha, status, materia_id } = req.body; // status: 'presente', 'ausente', 'justificado'

        const { data, error } = await supabase
            .from('asistencias')
            .upsert({
                alumno_id,
                fecha,
                status,
                materia_id,
                recorded_by: user.id
            })
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

export default withRoleProtection(handler, ['estudiante', 'representante', 'profesor', 'admin']);
