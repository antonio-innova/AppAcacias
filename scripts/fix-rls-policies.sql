-- ================================================================
-- SCRIPT: Arreglar Políticas RLS para tabla users
-- ================================================================
-- Este script corrige los permisos para que los usuarios
-- puedan leer y actualizar su propio perfil
-- ================================================================

-- PASO 1: Eliminar políticas antiguas (si existen)
-- ================================================================

DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Enable insert for registration" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;

-- PASO 2: Deshabilitar RLS temporalmente para testing
-- ================================================================
-- COMENTAR ESTA LÍNEA DESPUÉS DE PROBAR:
-- ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- PASO 3: Crear nuevas políticas más permisivas
-- ================================================================

-- Política 1: Los usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile" 
ON public.users
FOR SELECT 
TO authenticated
USING (auth.uid() = id);

-- Política 2: Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile" 
ON public.users
FOR UPDATE 
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Política 3: Permitir inserción para usuarios autenticados
CREATE POLICY "Users can insert own profile" 
ON public.users
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = id);

-- Política 4: Service role puede hacer todo (para el endpoint de creación)
CREATE POLICY "Service role can manage all users" 
ON public.users
FOR ALL 
TO service_role
USING (true)
WITH CHECK (true);

-- PASO 4: Asegurar que RLS esté habilitado
-- ================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- PASO 5: Verificar políticas
-- ================================================================

SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'users';

-- ================================================================
-- Si aún tienes problemas, TEMPORALMENTE puedes deshabilitar RLS:
-- ================================================================
-- ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
-- 
-- IMPORTANTE: Vuelve a habilitar después de probar:
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- ================================================================

