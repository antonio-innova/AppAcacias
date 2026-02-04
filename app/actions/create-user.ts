'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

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

export async function createUser(prevState: any, formData: FormData) {
  const nombre = formData.get('nombre') as string;
  const cedula = formData.get('cedula') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const rol = formData.get('rol') as string;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return { success: false, message: 'Falta la clave de servicio (SUPABASE_SERVICE_ROLE_KEY) en las variables de entorno.' };
  }

  // Basic validation
  if (!email || !password || !rol || !nombre || !cedula) {
    return { success: false, message: 'Todos los campos son obligatorios.' };
  }

  try {
    // 1. Create user in Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: nombre,
        cedula: cedula
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return { success: false, message: `Error al crear usuario: ${authError.message}` };
    }

    if (!authData.user) {
        return { success: false, message: 'No se pudo crear el usuario.' };
    }

    // 2. Insert into public.users
    // Note: If you have a trigger that creates the user in public.users automatically, update it instead.
    // However, usually triggers copying metadata are tricky. Let's try to upsert/update.
    // Given the previous schema analysis, we might need to insert manually if there is no trigger,
    // or update if there is one.
    // Let's assume we need to insert/upsert to be safe and set the role.

    const { error: dbError } = await supabaseAdmin
      .from('users')
      .upsert({
        id: authData.user.id,
        email: email,
        role: rol,
        nombres: nombre, // Assuming simple mapping for now
        cedula: cedula,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

    if (dbError) {
      console.error('Error creating public user:', dbError);
      // Optional: Delete auth user if db insert fails to maintain consistency?
      // For now, just report error.
      return { success: false, message: `Usuario creado pero falló al guardar datos: ${dbError.message}` };
    }

    revalidatePath('/admin/gestion-personal');
    return { success: true, message: 'Personal registrado correctamente.' };

  } catch (error: any) {
    console.error('Unexpected error:', error);
    return { success: false, message: `Error inesperado: ${error.message}` };
  }
}
