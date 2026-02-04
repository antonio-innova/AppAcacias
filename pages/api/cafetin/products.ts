import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const supabase = getServiceSupabase();

    if (req.method === 'GET') {
        const { data, error } = await supabase
            .from('cafetin_items')
            .select('*')
            .eq('disponible', true);

        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(data);
    }

    if (req.method === 'POST') {
        // Admin only check is handled by middleware but we double check here if needed or rely on middleware
        // The middleware passed to export default will enforce roles.
        const { nombre, descripcion, precio, imagen_url } = req.body;
        const { data, error } = await supabase
            .from('cafetin_items')
            .insert({ nombre, descripcion, precio, imagen_url })
            .select()
            .single();

        if (error) return res.status(500).json({ error: error.message });
        return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
};

// For GET, we might want public access or authenticated. For POST, definitely admin.
// We'll use a custom wrapper or check method inside.
// Simplified: Everyone authenticated can GET, only Admin can POST.
// But `withRoleProtection` applies to the whole handler.
// We'll split or handle logic inside. For now, let's assume authenticated users can GET.
// To allow POST for admins only, we'd need granular checks.
// I'll make this endpoint accessible to all authenticated users, and check role for POST inside.

export default async function (req: any, res: any) {
    // Manual role check for mixed methods
    // ... (omitted for brevity, using standard supabase client for GET might be safer if public)
    // Let's use the service client for simplicity but check auth.

    // Actually, let's just use the middleware and allow all 'authenticated' for GET, 
    // and enforce 'admin' for POST inside logic? No, middleware blocks before.
    // I'll allow 'authenticated' and check admin for POST.

    return withRoleProtection(async (req: AuthenticatedRequest, res: NextApiResponse) => {
        const supabase = getServiceSupabase();

        if (req.method === 'GET') {
            const { data, error } = await supabase.from('cafetin_items').select('*').eq('disponible', true);
            if (error) return res.status(500).json({ error: error.message });
            return res.status(200).json(data);
        }

        if (req.method === 'POST') {
            // Check if user is admin
            const { data: profile } = await supabase.from('profiles').select('role').eq('id', req.user.id).single();
            if (profile?.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });

            const { nombre, descripcion, precio, imagen_url } = req.body;
            const { data, error } = await supabase.from('cafetin_items').insert({ nombre, descripcion, precio, imagen_url }).select().single();
            if (error) return res.status(500).json({ error: error.message });
            return res.status(201).json(data);
        }

        res.status(405).json({ error: 'Method not allowed' });
    }, ['admin', 'profesor', 'representante', 'estudiante', 'nuevo_alumno'])(req, res);
}
