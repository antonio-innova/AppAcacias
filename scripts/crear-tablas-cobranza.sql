-- ============================================
-- MÓDULO: COBRANZA Y GESTIÓN DE COBROS
-- ============================================

-- Enum para tipos de deuda
DO $$ BEGIN
    CREATE TYPE tipo_deuda AS ENUM ('mensualidad', 'inscripcion', 'actividad', 'otro');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Enum para estados de pago
DO $$ BEGIN
    CREATE TYPE estado_pago AS ENUM ('pendiente', 'pagado', 'vencido', 'verificando', 'rechazado');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Tabla de deudas
CREATE TABLE IF NOT EXISTS public.deudas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    estudiante_id UUID REFERENCES auth.users(id) NOT NULL,
    representante_id UUID REFERENCES auth.users(id),
    descripcion TEXT NOT NULL,
    monto NUMERIC(10,2) NOT NULL CHECK (monto >= 0),
    tipo tipo_deuda DEFAULT 'otro',
    fecha_vencimiento TIMESTAMPTZ,
    estado estado_pago DEFAULT 'pendiente',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Tabla de pagos/transacciones
CREATE TABLE IF NOT EXISTS public.pagos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    deuda_id UUID REFERENCES public.deudas(id) ON DELETE CASCADE NOT NULL,
    usuario_id UUID REFERENCES auth.users(id) NOT NULL,
    monto NUMERIC(10,2) NOT NULL CHECK (monto >= 0),
    metodo_pago TEXT, -- pago_movil, transferencia, efectivo
    banco TEXT,
    numero_telefono TEXT,
    numero_referencia TEXT,
    fecha_pago TIMESTAMPTZ DEFAULT NOW(),
    estado estado_pago DEFAULT 'verificando',
    observaciones TEXT,
    verificado_por UUID REFERENCES auth.users(id),
    fecha_verificacion TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_deudas_estudiante ON public.deudas(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_deudas_representante ON public.deudas(representante_id);
CREATE INDEX IF NOT EXISTS idx_deudas_estado ON public.deudas(estado);
CREATE INDEX IF NOT EXISTS idx_deudas_vencimiento ON public.deudas(fecha_vencimiento);
CREATE INDEX IF NOT EXISTS idx_pagos_deuda ON public.pagos(deuda_id);
CREATE INDEX IF NOT EXISTS idx_pagos_usuario ON public.pagos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pagos_estado ON public.pagos(estado);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON public.pagos(fecha_pago DESC);

-- Trigger para actualizar updated_at en deudas
CREATE OR REPLACE FUNCTION update_deudas_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_deudas_updated_at ON public.deudas;
CREATE TRIGGER trigger_update_deudas_updated_at
    BEFORE UPDATE ON public.deudas
    FOR EACH ROW
    EXECUTE FUNCTION update_deudas_updated_at();

-- Trigger para actualizar updated_at en pagos
CREATE OR REPLACE FUNCTION update_pagos_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_pagos_updated_at ON public.pagos;
CREATE TRIGGER trigger_update_pagos_updated_at
    BEFORE UPDATE ON public.pagos
    FOR EACH ROW
    EXECUTE FUNCTION update_pagos_updated_at();

-- Trigger para actualizar estado de deuda cuando se aprueba un pago
CREATE OR REPLACE FUNCTION actualizar_estado_deuda_on_pago()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.estado = 'pagado' AND (OLD.estado IS NULL OR OLD.estado != 'pagado') THEN
        UPDATE public.deudas
        SET estado = 'pagado'
        WHERE id = NEW.deuda_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_actualizar_estado_deuda ON public.pagos;
CREATE TRIGGER trigger_actualizar_estado_deuda
    AFTER UPDATE ON public.pagos
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_estado_deuda_on_pago();

-- ============================================
-- POLÍTICAS RLS (Row Level Security)
-- ============================================

-- Habilitar RLS
ALTER TABLE public.deudas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos ENABLE ROW LEVEL SECURITY;

-- Políticas para deudas

-- Usuarios pueden ver sus propias deudas
DROP POLICY IF EXISTS "users select own deudas" ON public.deudas;
CREATE POLICY "users select own deudas"
    ON public.deudas FOR SELECT
    USING (
        estudiante_id = auth.uid() OR
        representante_id = auth.uid()
    );

-- Staff puede ver todas las deudas
DROP POLICY IF EXISTS "staff select all deudas" ON public.deudas;
CREATE POLICY "staff select all deudas"
    ON public.deudas FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'personal_cobranza')
        )
    );

-- Staff puede crear deudas
DROP POLICY IF EXISTS "staff insert deudas" ON public.deudas;
CREATE POLICY "staff insert deudas"
    ON public.deudas FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'personal_cobranza')
        )
    );

-- Staff puede actualizar deudas
DROP POLICY IF EXISTS "staff update deudas" ON public.deudas;
CREATE POLICY "staff update deudas"
    ON public.deudas FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'personal_cobranza')
        )
    );

-- Políticas para pagos

-- Usuarios pueden ver sus propios pagos
DROP POLICY IF EXISTS "users select own pagos" ON public.pagos;
CREATE POLICY "users select own pagos"
    ON public.pagos FOR SELECT
    USING (usuario_id = auth.uid());

-- Staff puede ver todos los pagos
DROP POLICY IF EXISTS "staff select all pagos" ON public.pagos;
CREATE POLICY "staff select all pagos"
    ON public.pagos FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'personal_cobranza')
        )
    );

-- Usuarios pueden insertar pagos para sus deudas
DROP POLICY IF EXISTS "users insert own pagos" ON public.pagos;
CREATE POLICY "users insert own pagos"
    ON public.pagos FOR INSERT
    WITH CHECK (
        usuario_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.deudas d
            WHERE d.id = deuda_id
              AND (d.estudiante_id = auth.uid() OR d.representante_id = auth.uid())
        )
    );

-- Staff puede actualizar pagos (verificar/rechazar)
DROP POLICY IF EXISTS "staff update pagos" ON public.pagos;
CREATE POLICY "staff update pagos"
    ON public.pagos FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'personal_cobranza')
        )
    );

