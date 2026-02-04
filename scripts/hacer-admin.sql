-- ================================================================
-- CONVERTIR USUARIO EN ADMINISTRADOR
-- ================================================================
-- Email: jdavila@iutcm.edu.ve
-- ================================================================

-- Opción 1: Si ya existe el usuario en la tabla users
UPDATE public.users 
SET role = 'admin' 
WHERE email = 'jdavila@iutcm.edu.ve';

-- Verificar que se actualizó
SELECT 
    id,
    email,
    nombres,
    apellidos,
    role,
    created_at
FROM public.users
WHERE email = 'jdavila@iutcm.edu.ve';

-- ================================================================
-- Si NO existe en la tabla users pero SÍ en auth.users:
-- ================================================================

/*
-- Primero, obtén el UUID de auth.users
SELECT id, email FROM auth.users WHERE email = 'jdavila@iutcm.edu.ve';

-- Luego inserta en users con ese UUID:
INSERT INTO public.users (
    id,
    email,
    role,
    nombres,
    apellidos,
    created_at,
    updated_at
)
VALUES (
    'UUID-AQUI',  -- Reemplaza con el UUID de auth.users
    'jdavila@iutcm.edu.ve',
    'admin',
    'Admin',
    'User',
    NOW(),
    NOW()
)
ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    updated_at = NOW();
*/

-- ================================================================
-- DESPUÉS DE EJECUTAR:
-- ================================================================
-- 1. Cierra sesión en la app: http://localhost:3000/
-- 2. Vuelve a iniciar sesión con tu email
-- 3. Verás el menú "⚙️ Admin" en el header
-- 4. Click en Admin para acceder al panel
-- ================================================================

