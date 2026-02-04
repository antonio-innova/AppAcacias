-- ================================================================
-- SCRIPT: Eliminar campos seccion y anio_escolar de inscripciones_completas
-- ================================================================
-- Este script elimina los campos que ya no se usan en el formulario
-- ================================================================

-- PASO 1: Eliminar vistas que dependen de las columnas
-- ================================================================

DROP VIEW IF EXISTS public.vista_inscripciones_resumen CASCADE;

-- PASO 2: Eliminar índice de anio_escolar (si existe)
-- ================================================================

DROP INDEX IF EXISTS public.idx_inscripciones_anio_escolar;

-- PASO 3: Eliminar columnas de la tabla
-- ================================================================

ALTER TABLE public.inscripciones_completas 
DROP COLUMN IF EXISTS seccion;

ALTER TABLE public.inscripciones_completas 
DROP COLUMN IF EXISTS anio_escolar;

-- PASO 4: Actualizar función de estadísticas
-- ================================================================

CREATE OR REPLACE FUNCTION public.estadisticas_inscripciones()
RETURNS TABLE (
    total_inscripciones BIGINT,
    pendientes BIGINT,
    aprobadas BIGINT,
    rechazadas BIGINT,
    por_grado JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_inscripciones,
        COUNT(*) FILTER (WHERE status = 'pendiente') as pendientes,
        COUNT(*) FILTER (WHERE status = 'aprobada') as aprobadas,
        COUNT(*) FILTER (WHERE status = 'rechazada') as rechazadas,
        jsonb_object_agg(grado_actual, grado_count) as por_grado
    FROM (
        SELECT 
            status,
            grado_actual,
            COUNT(*) as grado_count
        FROM public.inscripciones_completas 
        GROUP BY status, grado_actual
    ) subq;
END;
$$ LANGUAGE plpgsql;

-- PASO 5: Recrear vista de resumen (sin los campos eliminados)
-- ================================================================

CREATE OR REPLACE VIEW public.vista_inscripciones_resumen AS
SELECT 
    i.id,
    i.nombres || ' ' || i.apellidos AS nombre_completo,
    i.cedula,
    i.grado_actual,
    i.status,
    i.fecha_inscripcion,
    i.nombre_tutor || ' ' || i.apellido_tutor AS representante,
    i.telefono_tutor,
    i.email,
    i.fecha_cita,
    i.hora_cita,
    -- Contar documentos subidos
    (CASE WHEN i.partida_nacimiento_url IS NOT NULL THEN 1 ELSE 0 END +
     CASE WHEN i.cedula_estudiante_url IS NOT NULL THEN 1 ELSE 0 END +
     CASE WHEN i.foto_estudiante_url IS NOT NULL THEN 1 ELSE 0 END +
     CASE WHEN i.constancia_estudio_url IS NOT NULL THEN 1 ELSE 0 END +
     CASE WHEN i.cedula_representante_url IS NOT NULL THEN 1 ELSE 0 END) AS documentos_subidos,
    -- Documentos requeridos vs subidos
    CASE 
        WHEN i.partida_nacimiento_url IS NOT NULL 
         AND i.foto_estudiante_url IS NOT NULL 
         AND i.constancia_estudio_url IS NOT NULL 
         AND i.cedula_representante_url IS NOT NULL 
        THEN 'Completo'
        ELSE 'Incompleto'
    END AS estado_documentos
FROM public.inscripciones_completas i
ORDER BY i.fecha_inscripcion DESC;

-- ================================================================
-- VERIFICACIÓN
-- ================================================================

-- Verificar que las columnas fueron eliminadas
SELECT 
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'inscripciones_completas'
AND column_name IN ('seccion', 'anio_escolar');

-- Si no devuelve resultados, las columnas fueron eliminadas correctamente

-- ================================================================
-- NOTAS
-- ================================================================

/*
IMPORTANTE:
- Este script elimina permanentemente los campos seccion y anio_escolar
- Si ya hay datos en la tabla, estos campos se perderán
- El año escolar ahora se maneja de forma fija en el código (2025-2026)
- La sección se asignará posteriormente por los administradores
*/
