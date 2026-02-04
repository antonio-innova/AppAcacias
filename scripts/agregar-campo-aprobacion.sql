-- ================================================================
-- AGREGAR CAMPO DE APROBACIÓN A LA TABLA USERS
-- ================================================================

-- Agregar el campo renovacion_aprobada
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS renovacion_aprobada BOOLEAN DEFAULT NULL;

-- Comentario del campo
COMMENT ON COLUMN public.users.renovacion_aprobada IS 
'Estado de aprobación de renovación: NULL = no ha renovado, FALSE = pendiente, TRUE = aprobado';

-- Índice para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_users_renovacion_aprobada 
ON public.users(renovacion_aprobada);

-- Ver usuarios con renovación pendiente
SELECT 
    id,
    email,
    nombres,
    apellidos,
    grado_actual,
    matricula_renovada,
    renovacion_aprobada,
    created_at
FROM public.users
WHERE matricula_renovada = true 
AND renovacion_aprobada IS NOT TRUE
ORDER BY created_at DESC;

