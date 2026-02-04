import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { monto, metodo_pago, referencia, comprobante_url, concepto } = req.body;
    const user = req.user;

    const supabase = getServiceSupabase();

    try {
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

        if (error) throw error;

        return res.status(200).json({ pago: data });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};

export default withRoleProtection(handler, ['representante', 'estudiante', 'admin']);
