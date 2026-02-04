-- ============================================
-- CORREGIR FUNCIÓN has_role
-- ============================================
-- Este script corrige la función has_role para que funcione correctamente
-- con el enum user_role
-- ============================================

-- Usar CREATE OR REPLACE para actualizar la función sin eliminar las dependencias
CREATE OR REPLACE FUNCTION public.has_role(user_id UUID, roles TEXT[])
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = user_id 
    AND role::TEXT = ANY(roles)
  );
END;
$$;

-- Verificar que la función se creó correctamente
SELECT 
    proname as function_name,
    pg_get_function_arguments(oid) as arguments,
    pg_get_function_result(oid) as return_type
FROM pg_proc
WHERE proname = 'has_role'
AND pronamespace = 'public'::regnamespace;

