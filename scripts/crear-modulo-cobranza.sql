-- ============================================
-- MÓDULO DE COBRANZA - TABLAS
-- ============================================

-- Tabla: deudas
CREATE TABLE IF NOT EXISTS public.deudas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alumno_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    concepto TEXT NOT NULL,
    descripcion TEXT,
    monto DECIMAL(10, 2) NOT NULL,
    fecha_limite DATE NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagado', 'vencido')),
    mensualidad TEXT, -- Ej: "Mensualidad 1", "Mensualidad 2"
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: pagos
CREATE TABLE IF NOT EXISTS public.pagos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deuda_id UUID NOT NULL REFERENCES public.deudas(id) ON DELETE CASCADE,
    alumno_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    numero_telefono TEXT NOT NULL,
    banco TEXT NOT NULL,
    fecha_pago DATE NOT NULL,
    referencia TEXT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    estado_verificacion TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado_verificacion IN ('pendiente', 'aprobado', 'rechazado')),
    fecha_verificacion TIMESTAMP WITH TIME ZONE,
    verificado_por UUID REFERENCES auth.users(id),
    notas_admin TEXT,
    recibo_url TEXT,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX idx_deudas_alumno ON public.deudas(alumno_id);
CREATE INDEX idx_deudas_estado ON public.deudas(estado);
CREATE INDEX idx_deudas_fecha_limite ON public.deudas(fecha_limite);

CREATE INDEX idx_pagos_deuda ON public.pagos(deuda_id);
CREATE INDEX idx_pagos_alumno ON public.pagos(alumno_id);
CREATE INDEX idx_pagos_estado ON public.pagos(estado_verificacion);
CREATE INDEX idx_pagos_fecha ON public.pagos(fecha_pago);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.deudas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos ENABLE ROW LEVEL SECURITY;

-- Políticas para deudas
DROP POLICY IF EXISTS "Usuarios pueden ver sus propias deudas" ON public.deudas;
CREATE POLICY "Usuarios pueden ver sus propias deudas"
    ON public.deudas
    FOR SELECT
    USING (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Admins pueden ver todas las deudas" ON public.deudas;
CREATE POLICY "Admins pueden ver todas las deudas"
    ON public.deudas
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

DROP POLICY IF EXISTS "Admins pueden crear deudas" ON public.deudas;
CREATE POLICY "Admins pueden crear deudas"
    ON public.deudas
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

DROP POLICY IF EXISTS "Admins pueden actualizar deudas" ON public.deudas;
CREATE POLICY "Admins pueden actualizar deudas"
    ON public.deudas
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- Políticas para pagos
DROP POLICY IF EXISTS "Usuarios pueden ver sus propios pagos" ON public.pagos;
CREATE POLICY "Usuarios pueden ver sus propios pagos"
    ON public.pagos
    FOR SELECT
    USING (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Usuarios pueden crear pagos" ON public.pagos;
CREATE POLICY "Usuarios pueden crear pagos"
    ON public.pagos
    FOR INSERT
    WITH CHECK (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Admins pueden ver todos los pagos" ON public.pagos;
CREATE POLICY "Admins pueden ver todos los pagos"
    ON public.pagos
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

DROP POLICY IF EXISTS "Admins pueden actualizar pagos" ON public.pagos;
CREATE POLICY "Admins pueden actualizar pagos"
    ON public.pagos
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- ============================================
-- FUNCIÓN PARA ACTUALIZAR ESTADO DE DEUDA
-- ============================================

CREATE OR REPLACE FUNCTION actualizar_estado_deuda()
RETURNS TRIGGER AS $$
BEGIN
    -- Si el pago es aprobado, marcar la deuda como pagada
    IF NEW.estado_verificacion = 'aprobado' THEN
        UPDATE public.deudas
        SET estado = 'pagado'
        WHERE id = NEW.deuda_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar estado de deuda automáticamente
DROP TRIGGER IF EXISTS trigger_actualizar_estado_deuda ON public.pagos;
CREATE TRIGGER trigger_actualizar_estado_deuda
    AFTER UPDATE OF estado_verificacion ON public.pagos
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_estado_deuda();

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

-- Insertar deudas de ejemplo (ajusta el alumno_id según tu usuario)
-- INSERT INTO public.deudas (alumno_id, concepto, descripcion, monto, fecha_limite, mensualidad)
-- VALUES 
--     ('tu-user-id-aqui', 'Mensualidad 1', 'Cuota 01/Pago 10/10/2024', 150.00, '2024-10-10', 'Mensualidad 1'),
--     ('tu-user-id-aqui', 'Mensualidad 2', 'Cuota 02/Pago 15/11/2024', 150.00, '2024-11-15', 'Mensualidad 2'),
--     ('tu-user-id-aqui', 'Mensualidad 3', 'Cuota 03/Pago 15/12/2024', 150.00, '2024-12-15', 'Mensualidad 3'),
--     ('tu-user-id-aqui', 'Mensualidad 4', 'Cuota 04/Pago 15/01/2025', 150.00, '2025-01-15', 'Mensualidad 4');

-- ============================================
-- COMENTARIOS
-- ============================================

COMMENT ON TABLE public.deudas IS 'Tabla de deudas de estudiantes';
COMMENT ON TABLE public.pagos IS 'Tabla de pagos realizados por estudiantes';

COMMENT ON COLUMN public.deudas.estado IS 'Estado de la deuda: pendiente, pagado, vencido';
COMMENT ON COLUMN public.pagos.estado_verificacion IS 'Estado de verificación: pendiente, aprobado, rechazado';

