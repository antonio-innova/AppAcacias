-- ============================================
-- Tablas para Módulo de Cafetín y Compras
-- No destructivo: usa IF NOT EXISTS
-- ============================================

-- Productos del cafetín
CREATE TABLE IF NOT EXISTS public.productos_cafetin (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL,
    categoria TEXT NOT NULL, -- ej: 'platos', 'bebidas', 'snacks', 'postres'
    disponible BOOLEAN DEFAULT TRUE,
    imagen_url TEXT,
    created_by UUID REFERENCES auth.users(id),
    fecha_creacion TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pedidos del cafetín
CREATE TABLE IF NOT EXISTS public.pedidos_cafetin (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alumno_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total NUMERIC(10,2) NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','preparando','listo','entregado','cancelado')),
    metodo_pago TEXT,           -- pago_movil, efectivo, transferencia
    referencia_pago TEXT,
    banco TEXT,
    telefono_pago TEXT,
    aprobado_por_padre BOOLEAN DEFAULT FALSE,
    padre_id UUID REFERENCES auth.users(id),
    fecha_aprobacion TIMESTAMPTZ,
    fecha_pedido TIMESTAMPTZ DEFAULT NOW(),
    notas TEXT
);

-- Items de cada pedido
CREATE TABLE IF NOT EXISTS public.items_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.pedidos_cafetin(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES public.productos_cafetin(id) ON DELETE CASCADE,
    cantidad INTEGER NOT NULL DEFAULT 1,
    precio_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    fecha_creacion TIMESTAMPTZ DEFAULT NOW()
);

-- Historial de cambios de estado de los pedidos
CREATE TABLE IF NOT EXISTS public.historial_estado_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.pedidos_cafetin(id) ON DELETE CASCADE,
    estado_anterior TEXT,
    estado_nuevo TEXT NOT NULL,
    cambiado_por UUID REFERENCES auth.users(id),
    fecha_cambio TIMESTAMPTZ DEFAULT NOW(),
    notas TEXT
);

-- ============================================
-- Índices de apoyo
-- ============================================
CREATE INDEX IF NOT EXISTS idx_pedidos_cafetin_alumno ON public.pedidos_cafetin(alumno_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_cafetin_estado ON public.pedidos_cafetin(estado);
CREATE INDEX IF NOT EXISTS idx_items_pedido_pedido ON public.items_pedido(pedido_id);
CREATE INDEX IF NOT EXISTS idx_items_pedido_producto ON public.items_pedido(producto_id);

-- ============================================
-- Trigger simple para updated_at en productos_cafetin
-- ============================================
CREATE OR REPLACE FUNCTION public.set_updated_at_cafetin()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_productos_cafetin_updated_at'
  ) THEN
    CREATE TRIGGER trg_productos_cafetin_updated_at
    BEFORE UPDATE ON public.productos_cafetin
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at_cafetin();
  END IF;
END;
$$;


