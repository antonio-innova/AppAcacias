import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();
    const user = req.user;

    if (req.method === 'GET') {
        const { data, error } = await supabase
            .from('publicaciones')
            .select('*, profiles(full_name, avatar_url)')
            .order('created_at', { ascending: false });

        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    if (req.method === 'POST') {
        const { contenido, imagen_url } = req.body;

        const { data, error } = await supabase
            .from('publicaciones')
            .insert({
                author_id: user.id,
                contenido,
                imagen_url,
                likes: 0
            })
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

export default withRoleProtection(handler, ['admin', 'profesor', 'estudiante', 'representante']);
