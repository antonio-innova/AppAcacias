import { NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { fileName, fileType } = req.body;
    const user = req.user;

    if (!fileName || !fileType) {
        return res.status(400).json({ error: 'Missing fileName or fileType' });
    }

    const supabase = getServiceSupabase();
    const filePath = `${user.id}/${Date.now()}_${fileName}`;

    try {
        const { data, error } = await supabase.storage
            .from('documentos')
            .createSignedUploadUrl(filePath);

        if (error) throw error;

        return res.status(200).json({ signedUrl: data.signedUrl, path: filePath, token: data.token });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};

export default withRoleProtection(handler, ['nuevo_alumno', 'estudiante', 'representante', 'admin']);
