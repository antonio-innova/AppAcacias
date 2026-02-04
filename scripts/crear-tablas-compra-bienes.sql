-- ============================================
-- MÓDULO: COMPRA DE BIENES (ROPA)
-- ============================================

-- Tabla de productos de bienes (ropa, uniformes, etc.)
CREATE TABLE IF NOT EXISTS public.bienes_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    imagen TEXT, -- URL o base64
    disponible BOOLEAN DEFAULT true,
    talla TEXT, -- XS, S, M, L, XL, XXL
    color TEXT,
    categoria TEXT, -- uniforme, deportivo, accesorios
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Tabla de pedidos de bienes
CREATE TABLE IF NOT EXISTS public.bienes_pedidos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    items JSONB NOT NULL, -- [{ item_id, quantity, price, talla, color }]
    total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
    status pedido_status DEFAULT 'pendiente',
    metodo_pago TEXT, -- pago_movil, transferencia, etc.
    banco TEXT,
    telefono_pago TEXT,
    referencia_pago TEXT,
    aprobado_por_padre BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_bienes_items_disponible ON public.bienes_items(disponible);
CREATE INDEX IF NOT EXISTS idx_bienes_items_categoria ON public.bienes_items(categoria);
CREATE INDEX IF NOT EXISTS idx_bienes_pedidos_user ON public.bienes_pedidos(user_id);
CREATE INDEX IF NOT EXISTS idx_bienes_pedidos_status ON public.bienes_pedidos(status);
CREATE INDEX IF NOT EXISTS idx_bienes_pedidos_created ON public.bienes_pedidos(created_at DESC);

-- Trigger para actualizar updated_at en bienes_items
CREATE OR REPLACE FUNCTION update_bienes_items_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_bienes_items_updated_at ON public.bienes_items;
CREATE TRIGGER trigger_update_bienes_items_updated_at
    BEFORE UPDATE ON public.bienes_items
    FOR EACH ROW
    EXECUTE FUNCTION update_bienes_items_updated_at();

-- Trigger para actualizar updated_at en bienes_pedidos
CREATE OR REPLACE FUNCTION update_bienes_pedidos_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_bienes_pedidos_updated_at ON public.bienes_pedidos;
CREATE TRIGGER trigger_update_bienes_pedidos_updated_at
    BEFORE UPDATE ON public.bienes_pedidos
    FOR EACH ROW
    EXECUTE FUNCTION update_bienes_pedidos_updated_at();

-- ============================================
-- POLÍTICAS RLS (Row Level Security)
-- ============================================

-- Habilitar RLS
ALTER TABLE public.bienes_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bienes_pedidos ENABLE ROW LEVEL SECURITY;

-- Políticas para bienes_items
DROP POLICY IF EXISTS "public read bienes_items" ON public.bienes_items;
CREATE POLICY "public read bienes_items"
    ON public.bienes_items
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "staff insert bienes_items" ON public.bienes_items;
CREATE POLICY "staff insert bienes_items"
    ON public.bienes_items
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'profesor')
        )
    );

DROP POLICY IF EXISTS "staff update bienes_items" ON public.bienes_items;
CREATE POLICY "staff update bienes_items"
    ON public.bienes_items
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'profesor')
        )
    );

DROP POLICY IF EXISTS "staff delete bienes_items" ON public.bienes_items;
CREATE POLICY "staff delete bienes_items"
    ON public.bienes_items
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role = 'admin'
        )
    );

-- Políticas para bienes_pedidos
DROP POLICY IF EXISTS "owner insert bienes_pedidos" ON public.bienes_pedidos;
CREATE POLICY "owner insert bienes_pedidos"
    ON public.bienes_pedidos
    FOR INSERT
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "owner select bienes_pedidos" ON public.bienes_pedidos;
CREATE POLICY "owner select bienes_pedidos"
    ON public.bienes_pedidos
    FOR SELECT
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "staff select bienes_pedidos" ON public.bienes_pedidos;
CREATE POLICY "staff select bienes_pedidos"
    ON public.bienes_pedidos
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'profesor')
        )
    );

DROP POLICY IF EXISTS "owner update bienes_pedidos" ON public.bienes_pedidos;
CREATE POLICY "owner update bienes_pedidos"
    ON public.bienes_pedidos
    FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "staff update bienes_pedidos" ON public.bienes_pedidos;
CREATE POLICY "staff update bienes_pedidos"
    ON public.bienes_pedidos
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('admin', 'profesor')
        )
    )
    WITH CHECK (true);

