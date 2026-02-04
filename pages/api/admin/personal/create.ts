import { NextApiRequest, NextApiResponse } from 'next';
import { getServiceSupabase } from '../../../../lib/supabaseClient';
import { withRoleProtection, AuthenticatedRequest } from '../../../../lib/authMiddleware';

const handler = async (req: AuthenticatedRequest, res: NextApiResponse) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const supabase = getServiceSupabase();
    const {
        cedula,
        nombres,
        apellidos,
        email,
        telefono,
        direccion,
        tipo,
        especialidad,
        departamento,
        fecha_ingreso,
        observaciones,
        password,
        perfil // Nuevo campo para el perfil/rol
    } = req.body;

    try {
        // Validaciones
        if (!cedula || !nombres || !apellidos || !email || !password || !perfil) {
            return res.status(400).json({ 
                error: 'Faltan campos requeridos: cédula, nombres, apellidos, email, contraseña y perfil' 
            });
        }

        if (password.length < 6) {
            return res.status(400).json({ 
                error: 'La contraseña debe tener al menos 6 caracteres' 
            });
        }

        // Verificar si la cédula o email ya existe en personal
        const { data: existingPersonal, error: checkError } = await supabase
            .from('personal')
            .select('id, email, cedula')
            .or(`cedula.eq.${cedula},email.eq.${email}`)
            .limit(1)
            .maybeSingle();

        if (existingPersonal && !checkError) {
            return res.status(400).json({ 
                error: existingPersonal.email === email 
                    ? 'Ya existe personal registrado con este correo electrónico'
                    : 'Ya existe personal registrado con esta cédula'
            });
        }

        // 1. Crear usuario en auth.users
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                full_name: `${nombres} ${apellidos}`,
                cedula,
                tipo_personal: tipo
            }
        });

        if (authError) {
            console.error('Error creating auth user:', authError);
            
            // Mensajes de error más específicos
            let errorMessage = 'Error al crear usuario en el sistema de autenticación';
            if (authError.message.includes('already registered') || authError.message.includes('already exists')) {
                errorMessage = 'Ya existe un usuario registrado con este correo electrónico';
            } else if (authError.message) {
                errorMessage = authError.message;
            }
            
            return res.status(400).json({ 
                error: errorMessage
            });
        }

        const userId = authData.user.id;

        // 2. Upsert perfil con el rol/perfil seleccionado (inserta si no existe, actualiza si existe)
        const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
                id: userId,
                role: perfil,
                full_name: `${nombres} ${apellidos}`,
                email: email,
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' });

        if (profileError) {
            console.error('Error updating profile:', profileError);
            // Si falla, intentamos eliminar el usuario de auth
            await supabase.auth.admin.deleteUser(userId);
            return res.status(500).json({ 
                error: 'Error al actualizar perfil: ' + profileError.message 
            });
        }

        // 3. Crear registro en tabla personal
        const { data: personalData, error: personalError } = await supabase
            .from('personal')
            .insert({
                user_id: userId,
                cedula,
                nombres,
                apellidos,
                email,
                telefono: telefono || null,
                direccion: direccion || null,
                tipo,
                especialidad: especialidad || null,
                departamento: departamento || null,
                fecha_ingreso: fecha_ingreso || null,
                observaciones: observaciones || null,
                activo: true,
                created_by: req.user?.id
            })
            .select()
            .single();

        if (personalError) {
            console.error('Error creating personal:', personalError);
            // Si falla, intentamos eliminar el usuario de auth
            await supabase.auth.admin.deleteUser(userId);
            return res.status(500).json({ 
                error: 'Error al crear registro de personal: ' + personalError.message 
            });
        }

        return res.status(201).json({
            message: 'Personal registrado exitosamente',
            data: {
                personal: personalData,
                user: {
                    id: userId,
                    email: email,
                    perfil: perfil
                }
            }
        });

    } catch (error: any) {
        console.error('Error in create personal:', error);
        return res.status(500).json({ 
            error: error.message || 'Error interno del servidor' 
        });
    }
};

export default withRoleProtection(handler, ['admin']);

