-- ============================================
-- MÓDULO: GESTIÓN DE PERSONAL, DOCENTES Y CITAS
-- ============================================

-- Enum para tipos de personal
DO $$ BEGIN
    CREATE TYPE tipo_personal AS ENUM ('administrativo', 'docente', 'coordinador', 'personal_apoyo');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Enum para tipos de cita
DO $$ BEGIN
    CREATE TYPE tipo_cita AS ENUM ('tutoria', 'reunion', 'entrevista', 'consulta_academica');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Enum para estado de cita
DO $$ BEGIN
    CREATE TYPE estado_cita AS ENUM ('pendiente', 'confirmada', 'completada', 'cancelada');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Tabla de personal (docentes y administrativos)
CREATE TABLE IF NOT EXISTS public.personal (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) UNIQUE,
    cedula TEXT UNIQUE NOT NULL,
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    telefono TEXT,
    direccion TEXT,
    tipo tipo_personal DEFAULT 'administrativo',
    especialidad TEXT, -- Para docentes
    departamento TEXT,
    fecha_ingreso DATE,
    activo BOOLEAN DEFAULT true,
    documentacion JSONB, -- {cedula_url, titulo_url, referencias_url, etc}
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Tabla de tipos de cita personalizados
CREATE TABLE IF NOT EXISTS public.tipos_cita (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    duracion_minutos INTEGER DEFAULT 30,
    color TEXT DEFAULT '#3B82F6',
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Tabla de citas/reuniones
CREATE TABLE IF NOT EXISTS public.citas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tipo_cita_id UUID REFERENCES public.tipos_cita(id),
    estudiante_id UUID REFERENCES auth.users(id), -- Estudiante relacionado
    representante_id UUID REFERENCES auth.users(id), -- Quien solicita la cita
    personal_id UUID REFERENCES public.personal(id), -- Con quién es la cita
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    motivo TEXT,
    estado estado_cita DEFAULT 'pendiente',
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_personal_cedula ON public.personal(cedula);
CREATE INDEX IF NOT EXISTS idx_personal_email ON public.personal(email);
CREATE INDEX IF NOT EXISTS idx_personal_tipo ON public.personal(tipo);
CREATE INDEX IF NOT EXISTS idx_personal_activo ON public.personal(activo);
CREATE INDEX IF NOT EXISTS idx_citas_fecha ON public.citas(fecha);
CREATE INDEX IF NOT EXISTS idx_citas_representante ON public.citas(representante_id);
CREATE INDEX IF NOT EXISTS idx_citas_personal ON public.citas(personal_id);
CREATE INDEX IF NOT EXISTS idx_citas_estado ON public.citas(estado);

-- Triggers updated_at
CREATE OR REPLACE FUNCTION update_personal_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_personal_updated_at ON public.personal;
CREATE TRIGGER trigger_update_personal_updated_at
    BEFORE UPDATE ON public.personal
    FOR EACH ROW
    EXECUTE FUNCTION update_personal_updated_at();

CREATE OR REPLACE FUNCTION update_citas_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_citas_updated_at ON public.citas;
CREATE TRIGGER trigger_update_citas_updated_at
    BEFORE UPDATE ON public.citas
    FOR EACH ROW
    EXECUTE FUNCTION update_citas_updated_at();

-- ============================================
-- POLÍTICAS RLS
-- ============================================

ALTER TABLE public.personal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tipos_cita ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citas ENABLE ROW LEVEL SECURITY;

-- Políticas personal
CREATE POLICY "admin_all_personal" ON public.personal FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "personal_read_own" ON public.personal FOR SELECT USING (user_id = auth.uid());

-- Políticas tipos_cita
CREATE POLICY "admin_all_tipos_cita" ON public.tipos_cita FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "public_read_tipos_cita" ON public.tipos_cita FOR SELECT USING (activo = true);

-- Políticas citas
CREATE POLICY "admin_all_citas" ON public.citas FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "representante_own_citas" ON public.citas FOR SELECT USING (representante_id = auth.uid());

CREATE POLICY "personal_own_citas" ON public.citas FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.personal WHERE id = citas.personal_id AND user_id = auth.uid())
);

CREATE POLICY "representante_insert_citas" ON public.citas FOR INSERT WITH CHECK (representante_id = auth.uid());

CREATE POLICY "representante_update_own_citas" ON public.citas FOR UPDATE USING (representante_id = auth.uid());

-- ============================================
-- DATOS INICIALES: Tipos de Cita por Defecto
-- ============================================
INSERT INTO public.tipos_cita (nombre, descripcion, duracion_minutos, color, activo)
VALUES
    ('Tutoría', 'Tutoría estudiantil y tutor', 30, '#3B82F6', true),
    ('Reunión', 'Reunión con personal del instituto', 45, '#8B5CF6', true),
    ('Entrevista', 'Entrevista para admisiones o nuevos candidatos', 60, '#10B981', true),
    ('Consulta Académica', 'Resolución de dudas sobre materias', 30, '#F59E0B', true)
ON CONFLICT DO NOTHING;

