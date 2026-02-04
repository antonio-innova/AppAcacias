-- ================================================================
-- MÓDULO: Notas y Asistencia
-- ================================================================

-- ================================================================
-- TABLA: materias
-- ================================================================
CREATE TABLE IF NOT EXISTS public.materias (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(100) NOT NULL,
    codigo VARCHAR(20),
    grado VARCHAR(50),
    profesor_id UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================================
-- TABLA: notas
-- ================================================================
CREATE TABLE IF NOT EXISTS public.notas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alumno_id UUID NOT NULL REFERENCES public.users(id),
    materia_id UUID NOT NULL REFERENCES public.materias(id),
    lapso INTEGER NOT NULL CHECK (lapso IN (1, 2, 3)),
    nota DECIMAL(5,2) CHECK (nota >= 0 AND nota <= 20),
    observaciones TEXT,
    profesor_id UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(alumno_id, materia_id, lapso)
);

-- ================================================================
-- TABLA: asistencia
-- ================================================================
CREATE TABLE IF NOT EXISTS public.asistencia (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alumno_id UUID NOT NULL REFERENCES public.users(id),
    fecha DATE NOT NULL,
    materia_id UUID REFERENCES public.materias(id),
    status VARCHAR(20) NOT NULL CHECK (status IN ('presente', 'ausente', 'tardanza', 'justificado')),
    observaciones TEXT,
    profesor_id UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(alumno_id, fecha, materia_id)
);

-- ================================================================
-- TABLA: justificaciones
-- ================================================================
CREATE TABLE IF NOT EXISTS public.justificaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asistencia_id UUID NOT NULL REFERENCES public.asistencia(id),
    alumno_id UUID NOT NULL REFERENCES public.users(id),
    representante_id UUID REFERENCES public.users(id),
    motivo TEXT NOT NULL,
    detalles TEXT,
    documento_url TEXT,
    status VARCHAR(20) DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'aprobada', 'rechazada')),
    fecha_justificacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    revisado_por UUID REFERENCES public.users(id),
    fecha_revision TIMESTAMP WITH TIME ZONE,
    comentario_revision TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================================
-- ÍNDICES
-- ================================================================
CREATE INDEX IF NOT EXISTS idx_materias_grado ON public.materias(grado);
CREATE INDEX IF NOT EXISTS idx_materias_profesor ON public.materias(profesor_id);

CREATE INDEX IF NOT EXISTS idx_notas_alumno ON public.notas(alumno_id);
CREATE INDEX IF NOT EXISTS idx_notas_materia ON public.notas(materia_id);
CREATE INDEX IF NOT EXISTS idx_notas_lapso ON public.notas(lapso);

CREATE INDEX IF NOT EXISTS idx_asistencia_alumno ON public.asistencia(alumno_id);
CREATE INDEX IF NOT EXISTS idx_asistencia_fecha ON public.asistencia(fecha);
CREATE INDEX IF NOT EXISTS idx_asistencia_status ON public.asistencia(status);

CREATE INDEX IF NOT EXISTS idx_justificaciones_status ON public.justificaciones(status);
CREATE INDEX IF NOT EXISTS idx_justificaciones_asistencia ON public.justificaciones(asistencia_id);

-- ================================================================
-- RLS POLICIES
-- ================================================================

-- Materias
ALTER TABLE public.materias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Todos pueden ver materias"
    ON public.materias FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Profesores pueden crear materias"
    ON public.materias FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('profesor', 'admin')
        )
    );

-- Notas
ALTER TABLE public.notas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Alumnos ven sus propias notas"
    ON public.notas FOR SELECT
    TO authenticated
    USING (
        alumno_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('profesor', 'admin')
        )
    );

CREATE POLICY "Profesores pueden gestionar notas"
    ON public.notas FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('profesor', 'admin')
        )
    );

-- Asistencia
ALTER TABLE public.asistencia ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios ven asistencia relacionada"
    ON public.asistencia FOR SELECT
    TO authenticated
    USING (
        alumno_id = auth.uid()
        OR profesor_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('admin')
        )
    );

CREATE POLICY "Profesores gestionan asistencia"
    ON public.asistencia FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('profesor', 'admin')
        )
    );

-- Justificaciones
ALTER TABLE public.justificaciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ver justificaciones relacionadas"
    ON public.justificaciones FOR SELECT
    TO authenticated
    USING (
        alumno_id = auth.uid()
        OR representante_id = auth.uid()
        OR revisado_por = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('profesor', 'admin')
        )
    );

CREATE POLICY "Crear justificaciones"
    ON public.justificaciones FOR INSERT
    TO authenticated
    WITH CHECK (
        representante_id = auth.uid()
        OR alumno_id = auth.uid()
    );

CREATE POLICY "Profesores actualizan justificaciones"
    ON public.justificaciones FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role IN ('profesor', 'admin')
        )
    );

-- ================================================================
-- COMENTARIOS
-- ================================================================
COMMENT ON TABLE public.materias IS 'Materias impartidas en el instituto';
COMMENT ON TABLE public.notas IS 'Notas de alumnos por materia y lapso';
COMMENT ON TABLE public.asistencia IS 'Registro de asistencia diaria';
COMMENT ON TABLE public.justificaciones IS 'Justificaciones de inasistencias';

-- ================================================================
-- DATOS DE PRUEBA (OPCIONAL)
-- ================================================================

-- Insertar materias de ejemplo
INSERT INTO public.materias (nombre, codigo, grado) VALUES
('Matemáticas', 'MAT-5A', '5to'),
('Lengua y Literatura', 'LIT-5A', '5to'),
('Ciencias Naturales', 'CIE-5A', '5to'),
('Historia de Venezuela', 'HIS-5A', '5to'),
('Inglés', 'ING-5A', '5to');

COMMENT ON COLUMN public.asistencia.status IS 'presente, ausente, tardanza, justificado';
COMMENT ON COLUMN public.justificaciones.status IS 'pendiente, aprobada, rechazada';


