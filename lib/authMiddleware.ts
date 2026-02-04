import { NextApiRequest, NextApiResponse } from 'next';
import { getServiceSupabase } from './supabaseClient';

export type AuthenticatedRequest = NextApiRequest & {
    user: any;
};

export const withRoleProtection = (handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void>, allowedRoles: string[]) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(401).json({ error: 'Missing authorization token' });
            }

            const supabase = getServiceSupabase();
            const { data: { user }, error } = await supabase.auth.getUser(token);

            if (error || !user) {
                return res.status(401).json({ error: 'Invalid token' });
            }

            // Check user role in profiles table
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single();

            if (profileError || !profile) {
                return res.status(403).json({ error: 'Profile not found' });
            }

            if (!allowedRoles.includes(profile.role)) {
                return res.status(403).json({ error: 'Insufficient permissions' });
            }

            (req as AuthenticatedRequest).user = user;
            return handler(req as AuthenticatedRequest, res);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    };
};
