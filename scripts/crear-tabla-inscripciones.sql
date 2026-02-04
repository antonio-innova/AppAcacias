-- ================================================================
-- TABLA: inscripciones_nuevas
-- Guarda las solicitudes de inscripción de nuevos alumnos
-- ================================================================

CREATE TABLE IF NOT EXISTS public.inscripciones_nuevas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Datos Personales
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    cedula VARCHAR(20),
    fecha_nacimiento DATE,
    telefono VARCHAR(20),
    direccion TEXT,
    email VARCHAR(255) NOT NULL,
    
    -- Datos Académicos
    grado VARCHAR(50),
    seccion VARCHAR(10),
    anio_escolar VARCHAR(20),
    escuela_procedencia VARCHAR(255),
    promedio_procedencia DECIMAL(4,2),
    repitio_grado BOOLEAN DEFAULT false,
    
    -- Datos del Tutor/Representante
    relacion_tutor VARCHAR(50),
    nombres_tutor VARCHAR(100),
    apellidos_tutor VARCHAR(100),
    cedula_tutor VARCHAR(20),
    telefono_tutor VARCHAR(20),
    email_tutor VARCHAR(255),
    ocupacion_tutor VARCHAR(100),
    direccion_tutor TEXT,
    
    -- Documentos (URLs de Supabase Storage)
    partida_nacimiento_url TEXT,
    cedula_estudiante_url TEXT,
    foto_carnet_url TEXT,
    constancia_estudios_url TEXT,
    cedula_representante_url TEXT,
    comprobante_domicilio_url TEXT,
    
    -- Cita agendada
    fecha_cita DATE,
    hora_cita TIME,
    
    -- Estado de aprobación
    aprobada BOOLEAN DEFAULT NULL, -- null = pendiente, true = aprobada, false = rechazada
    notas_admin TEXT,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    aprobada_por UUID REFERENCES auth.users(id),
    aprobada_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_inscripciones_email ON public.inscripciones_nuevas(email);
CREATE INDEX IF NOT EXISTS idx_inscripciones_cedula ON public.inscripciones_nuevas(cedula);
CREATE INDEX IF NOT EXISTS idx_inscripciones_aprobada ON public.inscripciones_nuevas(aprobada);
CREATE INDEX IF NOT EXISTS idx_inscripciones_created_at ON public.inscripciones_nuevas(created_at);

-- RLS Policies
ALTER TABLE public.inscripciones_nuevas ENABLE ROW LEVEL SECURITY;

-- Policy: Admins pueden ver todas las inscripciones
CREATE POLICY "Admins can view all inscripciones"
    ON public.inscripciones_nuevas
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Policy: Admins pueden actualizar inscripciones
CREATE POLICY "Admins can update inscripciones"
    ON public.inscripciones_nuevas
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Policy: Usuarios pueden insertar su propia inscripción
CREATE POLICY "Users can insert own inscripcion"
    ON public.inscripciones_nuevas
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Policy: Service role puede hacer todo
CREATE POLICY "Service role can do everything on inscripciones"
    ON public.inscripciones_nuevas
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Comentarios
COMMENT ON TABLE public.inscripciones_nuevas IS 'Solicitudes de inscripción de nuevos alumnos';
COMMENT ON COLUMN public.inscripciones_nuevas.aprobada IS 'null = pendiente, true = aprobada, false = rechazada';

