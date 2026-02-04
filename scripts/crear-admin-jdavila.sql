-- ================================================================
-- CREAR/ACTUALIZAR USUARIO ADMIN: jdavila@iutcm.edu.ve
-- ================================================================

-- PASO 1: Ver si existe en auth.users
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'jdavila@iutcm.edu.ve';

-- COPIA EL UUID QUE APARECE ARRIBA ↑

-- ================================================================
-- PASO 2: REEMPLAZA 'TU-UUID-AQUI' con el UUID que copiaste
-- ================================================================

-- Insertar o actualizar en users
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
    'TU-UUID-AQUI',  -- ← PEGA AQUÍ EL UUID DE ARRIBA
    'jdavila@iutcm.edu.ve',
    'admin',
    'Admin',
    'User',
    NOW(),
    NOW()
)
ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    email = 'jdavila@iutcm.edu.ve',
    updated_at = NOW();

-- ================================================================
-- PASO 3: Verificar que se creó/actualizó
-- ================================================================

SELECT 
    id,
    email,
    role,
    nombres,
    apellidos,
    created_at
FROM public.users
WHERE email = 'jdavila@iutcm.edu.ve';

-- Deberías ver:
-- role: admin ✓

-- ================================================================

