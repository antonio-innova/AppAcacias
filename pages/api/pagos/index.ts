import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();
    const user = req.user;

    if (req.method === 'GET') {
        // Users see their own payments. Admins see all (logic could be refined here or via RLS).
        // RLS already handles "Users view own" and "Admins view all".
        // So we just select * and let RLS filtering happen?
        // Wait, service role bypasses RLS. We must manually filter if using service role client.
        // OR we use the user's token to create a client.
        // But `getServiceSupabase` uses service key.
        // Better to manually filter here for safety if using service client.

        let query = supabase.from('pagos').select('*').order('created_at', { ascending: false });

        // Check role to decide filter
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();

        if (profile?.role !== 'admin' && profile?.role !== 'cobranza') {
            query = query.eq('user_id', user.id);
        }

        const { data, error } = await query;
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    if (req.method === 'POST') {
        const { monto, metodo_pago, referencia, comprobante_url, concepto } = req.body;

        const { data, error } = await supabase
            .from('pagos')
            .insert({
                user_id: user.id,
                monto,
                metodo_pago,
                referencia,
                comprobante_url,
                concepto,
                status: 'pendiente'
            })
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

export default withRoleProtection(handler, ['estudiante', 'representante', 'admin', 'cobranza']);
