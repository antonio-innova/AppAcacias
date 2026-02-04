-- ================================================================
-- SCRIPT: Crear Tabla USERS en Supabase
-- ================================================================
-- Este script crea la tabla users necesaria para el sistema
-- ================================================================

-- PASO 1: Crear la tabla users
-- ================================================================

CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'estudiante',
    
    -- Datos personales
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    cedula VARCHAR(20),
    telefono VARCHAR(20),
    direccion TEXT,
    fecha_nacimiento DATE,
    
    -- Datos académicos
    grado_actual VARCHAR(50),
    seccion_actual VARCHAR(10),
    anio_escolar VARCHAR(20),
    
    -- Estado de matrícula
    matricula_renovada BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PASO 2: Crear índices para mejorar rendimiento
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_cedula ON public.users(cedula);
CREATE INDEX IF NOT EXISTS idx_users_matricula_renovada ON public.users(matricula_renovada);

-- PASO 3: Configurar Row Level Security (RLS)
-- ================================================================

-- Habilitar RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile" 
ON public.users
FOR SELECT 
USING (auth.uid() = id);

-- Política: Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile" 
ON public.users
FOR UPDATE 
USING (auth.uid() = id);

-- Política: Permitir inserción durante registro
CREATE POLICY "Enable insert for registration" 
ON public.users
FOR INSERT 
WITH CHECK (true);

-- PASO 4: Crear función para actualizar updated_at automáticamente
-- ================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger
DROP TRIGGER IF EXISTS set_updated_at ON public.users;
CREATE TRIGGER set_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- PASO 5: Verificar que se creó correctamente
-- ================================================================

SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'users'
ORDER BY ordinal_position;

-- ================================================================
-- ¡LISTO! Ahora puedes crear el usuario de prueba
-- ================================================================
-- Ve a: http://localhost:3000/debug/crear-usuario
-- ================================================================

