-- ================================================================
-- SCRIPT: Crear Tabla INSCRIPCIONES COMPLETA en Supabase
-- ================================================================
-- Este script crea la tabla completa para manejar el proceso de
-- inscripción/registro con todos los datos del formulario
-- ================================================================

-- PASO 1: Crear ENUM para estados de inscripción
-- ================================================================

DO $$ BEGIN
    CREATE TYPE inscripcion_status AS ENUM (
        'pendiente',
        'en_revision', 
        'aprobada',
        'rechazada',
        'documentos_faltantes',
        'cita_programada',
        'completada'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- PASO 2: Crear tabla principal de inscripciones
-- ================================================================

CREATE TABLE IF NOT EXISTS public.inscripciones_completas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Relación con usuario de Supabase Auth
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Metadatos del proceso
    status inscripcion_status DEFAULT 'pendiente',
    fecha_inscripcion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- DATOS PERSONALES DEL ESTUDIANTE
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    cedula VARCHAR(20) UNIQUE NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    telefono VARCHAR(20),
    direccion TEXT NOT NULL,
    email VARCHAR(255) NOT NULL,
    
    -- NOTA: La contraseña NO se almacena aquí
    -- Se maneja en Supabase Auth con contraseña temporal
    -- que el usuario debe cambiar después
    
    -- DATOS ACADÉMICOS
    grado_actual VARCHAR(20) NOT NULL,
    promedio_procedencia DECIMAL(4,2),
    escuela_procedencia VARCHAR(255),
    repitio_grado BOOLEAN DEFAULT FALSE,
    
    -- DATOS DEL TUTOR/REPRESENTANTE
    relacion_tutor VARCHAR(50) NOT NULL, -- padre, madre, tutor, etc.
    nombre_tutor VARCHAR(100) NOT NULL,
    apellido_tutor VARCHAR(100) NOT NULL,
    cedula_tutor VARCHAR(20) NOT NULL,
    telefono_tutor VARCHAR(20) NOT NULL,
    email_tutor VARCHAR(255),
    direccion_tutor TEXT,
    ocupacion_tutor VARCHAR(100),
    
    -- DOCUMENTOS (URLs de archivos en Supabase Storage)
    partida_nacimiento_url TEXT,
    cedula_estudiante_url TEXT,
    foto_estudiante_url TEXT,
    constancia_estudio_url TEXT,
    cedula_representante_url TEXT,
    constancia_trabajo_url TEXT,
    otros_documentos_url TEXT,
    
    -- DATOS DE LA CITA
    fecha_cita DATE,
    hora_cita TIME,
    observaciones_cita TEXT,
    
    -- CAMPOS DE AUDITORÍA
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    
    -- DATOS ADICIONALES (JSON para flexibilidad)
    datos_adicionales JSONB DEFAULT '{}',
    
    -- TIMESTAMPS
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PASO 3: Crear índices para optimizar consultas
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_inscripciones_user_id ON public.inscripciones_completas(user_id);
CREATE INDEX IF NOT EXISTS idx_inscripciones_cedula ON public.inscripciones_completas(cedula);
CREATE INDEX IF NOT EXISTS idx_inscripciones_status ON public.inscripciones_completas(status);
CREATE INDEX IF NOT EXISTS idx_inscripciones_fecha_inscripcion ON public.inscripciones_completas(fecha_inscripcion DESC);
CREATE INDEX IF NOT EXISTS idx_inscripciones_cedula_tutor ON public.inscripciones_completas(cedula_tutor);
CREATE INDEX IF NOT EXISTS idx_inscripciones_grado ON public.inscripciones_completas(grado_actual);

-- PASO 4: Configurar Row Level Security (RLS)
-- ================================================================

ALTER TABLE public.inscripciones_completas ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver y editar sus propias inscripciones
CREATE POLICY "Users can manage own inscriptions" 
ON public.inscripciones_completas
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Política: Los administradores pueden ver todas las inscripciones
CREATE POLICY "Admins can view all inscriptions" 
ON public.inscripciones_completas
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role IN ('admin', 'coordinador')
    )
);

-- Política: Los administradores pueden actualizar inscripciones
CREATE POLICY "Admins can update inscriptions" 
ON public.inscripciones_completas
FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role IN ('admin', 'coordinador')
    )
);

-- PASO 5: Crear función para actualizar timestamp automáticamente
-- ================================================================

CREATE OR REPLACE FUNCTION update_inscripcion_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    NEW.fecha_actualizacion := NOW();
    
    -- Si se actualiza por un admin, registrar quién lo hizo
    IF NEW.updated_by IS NULL THEN
        NEW.updated_by := auth.uid();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger para actualizar timestamp
DROP TRIGGER IF EXISTS trigger_update_inscripcion_timestamp ON public.inscripciones_completas;
CREATE TRIGGER trigger_update_inscripcion_timestamp
BEFORE UPDATE ON public.inscripciones_completas
FOR EACH ROW
EXECUTE FUNCTION update_inscripcion_timestamp();

-- NOTA: La generación de código QR se maneja en un proceso separado
-- No se incluye en el proceso de registro/inscripción

-- PASO 7: Crear vista para reportes y consultas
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

-- PASO 8: Crear función para estadísticas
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

-- ================================================================
-- VERIFICACIÓN Y DATOS DE PRUEBA
-- ================================================================

-- Verificar que la tabla se creó correctamente
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'inscripciones_completas'
ORDER BY ordinal_position;

-- Comentarios para documentación
COMMENT ON TABLE public.inscripciones_completas IS 'Tabla principal para manejar el proceso completo de inscripción de estudiantes';
COMMENT ON COLUMN public.inscripciones_completas.status IS 'Estado actual de la inscripción: pendiente, en_revision, aprobada, rechazada, etc.';
COMMENT ON COLUMN public.inscripciones_completas.datos_adicionales IS 'Campo JSON para almacenar datos adicionales flexibles';

-- ================================================================
-- INSTRUCCIONES DE USO
-- ================================================================

/*
INSTRUCCIONES PARA USAR ESTA TABLA:

1. INSERTAR UNA NUEVA INSCRIPCIÓN:
   INSERT INTO public.inscripciones_completas (
       user_id, nombres, apellidos, cedula, fecha_nacimiento,
       telefono, direccion, email, grado_actual, ...
   ) VALUES (...);

2. ACTUALIZAR ESTADO DE INSCRIPCIÓN:
   UPDATE public.inscripciones_completas 
   SET status = 'aprobada', updated_by = auth.uid()
   WHERE id = 'uuid-de-la-inscripcion';

3. SUBIR DOCUMENTOS:
   UPDATE public.inscripciones_completas 
   SET partida_nacimiento_url = 'url-del-archivo-en-storage'
   WHERE id = 'uuid-de-la-inscripcion';

4. GENERAR QR PARA ESTUDIANTE:
   -- La generación de QR se maneja en un proceso separado

5. VER RESUMEN DE INSCRIPCIONES:
   SELECT * FROM public.vista_inscripciones_resumen;

6. OBTENER ESTADÍSTICAS:
   SELECT * FROM public.estadisticas_inscripciones();
*/
