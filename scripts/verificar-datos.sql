-- ================================================================
-- VERIFICAR DATOS DEL USUARIO
-- ================================================================

-- 1. Ver todos los usuarios en la tabla users
SELECT 
    id,
    email,
    role,
    nombres,
    apellidos,
    grado_actual,
    matricula_renovada,
    created_at
FROM public.users
ORDER BY created_at DESC;

-- 2. Ver usuarios en Authentication
SELECT 
    id,
    email,
    created_at,
    confirmed_at,
    last_sign_in_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 5;

-- 3. Verificar el usuario de prueba específicamente
SELECT * FROM public.users 
WHERE email = 'alumno.prueba@lasacacias.edu';

-- 4. Ver políticas RLS activas
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'users';

-- 5. Verificar que RLS esté habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename = 'users';

