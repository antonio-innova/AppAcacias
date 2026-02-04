import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();
    const user = req.user;

    if (req.method === 'POST') {
        const { items, total } = req.body; // items: [{item_id, quantity, price}]

        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'No items in order' });
        }

        const { data, error } = await supabase
            .from('cafetin_pedidos')
            .insert({
                user_id: user.id,
                items,
                total,
                status: 'pendiente' // or 'preparando'
            })
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(201).json(data);
    }

    if (req.method === 'GET') {
        // Get own orders
        const { data, error } = await supabase
            .from('cafetin_pedidos')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

export default withRoleProtection(handler, ['estudiante', 'representante', 'admin', 'profesor']);
