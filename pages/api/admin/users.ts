import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();

    if (req.method === 'GET') {
        // List all profiles
        const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    if (req.method === 'PUT') {
        // Update user role
        const { user_id, role } = req.body;

        const { data, error } = await supabase
            .from('profiles')
            .update({ role })
            .eq('id', user_id)
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

export default withRoleProtection(handler, ['admin']);
