'use server';

import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export async function getPersonnel() {
  try {
    const roles = [
      'personal_administrativo',
      'red_social',
      'personal_cafetin',
      'personal_compra',
      'personal_cobranza'
    ];

    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .in('role', roles)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching personnel:', error);
      return { success: false, data: [] };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, data: [] };
  }
}

export async function deletePersonnel(userId: string) {
    try {
        // Delete from auth (using admin API)
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
        
        if (authError) {
             console.error('Error deleting auth user:', authError);
             return { success: false, message: 'Error al eliminar usuario de autenticación' };
        }

        // The user should be deleted from public.users via CASCADE if setup correctly, 
        // but if not, we delete it manually. 
        // Our create script had: id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
        // So deleting auth user is enough.
        
        return { success: true, message: 'Personal eliminado correctamente' };

    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, message: 'Error inesperado al eliminar' };
    }
}
