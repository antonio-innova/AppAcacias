-- ================================================================
-- SCRIPT: Crear Tabla ENTRADAS_SALIDAS en Supabase
-- ================================================================
-- Este script crea la tabla para registrar entradas y salidas
-- de estudiantes mediante escaneo de QR
-- ================================================================

-- PASO 1: Crear la tabla entradas_salidas
-- ================================================================

CREATE TABLE IF NOT EXISTS public.entradas_salidas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Usuario que registra
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Datos del usuario (para consultas rápidas)
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    cedula VARCHAR(20),
    role VARCHAR(50),
    
    -- Datos del registro
    colegio_id VARCHAR(100) NOT NULL DEFAULT 'LAS-ACACIAS',
    qr_value TEXT NOT NULL,
    accion VARCHAR(10) NOT NULL CHECK (accion IN ('entrada', 'salida')),
    
    -- Fecha y hora
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    hora TIME NOT NULL DEFAULT CURRENT_TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PASO 2: Crear índices para mejorar rendimiento
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_entradas_salidas_user_id ON public.entradas_salidas(user_id);
CREATE INDEX IF NOT EXISTS idx_entradas_salidas_cedula ON public.entradas_salidas(cedula);
CREATE INDEX IF NOT EXISTS idx_entradas_salidas_fecha ON public.entradas_salidas(fecha);
CREATE INDEX IF NOT EXISTS idx_entradas_salidas_colegio_id ON public.entradas_salidas(colegio_id);
CREATE INDEX IF NOT EXISTS idx_entradas_salidas_user_fecha ON public.entradas_salidas(user_id, fecha);
CREATE INDEX IF NOT EXISTS idx_entradas_salidas_created_at ON public.entradas_salidas(created_at DESC);

-- PASO 3: Configurar Row Level Security (RLS)
-- ================================================================

-- Habilitar RLS
ALTER TABLE public.entradas_salidas ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver sus propios registros
CREATE POLICY "Users can view own records" 
ON public.entradas_salidas
FOR SELECT 
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden insertar sus propios registros
CREATE POLICY "Users can insert own records" 
ON public.entradas_salidas
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Política: Los administradores pueden ver todos los registros
CREATE POLICY "Admins can view all records" 
ON public.entradas_salidas
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE users.id = auth.uid() 
        AND users.role = 'admin'
    )
);

-- PASO 4: Crear función para actualizar fecha y hora automáticamente
-- ================================================================

CREATE OR REPLACE FUNCTION update_entrada_salida_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha := CURRENT_DATE;
    NEW.hora := CURRENT_TIME;
    NEW.created_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger para actualizar fecha y hora
CREATE TRIGGER trigger_update_entrada_salida_timestamp
BEFORE INSERT ON public.entradas_salidas
FOR EACH ROW
EXECUTE FUNCTION update_entrada_salida_timestamp();

-- ================================================================
-- VERIFICACIÓN
-- ================================================================

-- Verificar que la tabla se creó correctamente
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'entradas_salidas'
ORDER BY ordinal_position;

