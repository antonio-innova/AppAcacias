-- ============================================
-- MÓDULO CAFETÍN - TABLAS
-- ============================================

-- Tabla: productos_cafetin
CREATE TABLE IF NOT EXISTS public.productos_cafetin (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    categoria TEXT NOT NULL, -- 'platos', 'bebidas', 'snacks', 'postres'
    disponible BOOLEAN DEFAULT true,
    imagen_url TEXT,
    created_by UUID REFERENCES auth.users(id),
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: pedidos_cafetin
CREATE TABLE IF NOT EXISTS public.pedidos_cafetin (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alumno_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total DECIMAL(10, 2) NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'preparando', 'listo', 'entregado', 'cancelado')),
    metodo_pago TEXT, -- 'pago_movil', 'efectivo', 'transferencia'
    referencia_pago TEXT,
    banco TEXT,
    telefono_pago TEXT,
    aprobado_por_padre BOOLEAN DEFAULT false,
    padre_id UUID REFERENCES auth.users(id),
    fecha_aprobacion TIMESTAMP WITH TIME ZONE,
    fecha_pedido TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notas TEXT
);

-- Tabla: items_pedido
CREATE TABLE IF NOT EXISTS public.items_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.pedidos_cafetin(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES public.productos_cafetin(id) ON DELETE CASCADE,
    cantidad INTEGER NOT NULL DEFAULT 1,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: historial_estado_pedido
CREATE TABLE IF NOT EXISTS public.historial_estado_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.pedidos_cafetin(id) ON DELETE CASCADE,
    estado_anterior TEXT,
    estado_nuevo TEXT NOT NULL,
    cambiado_por UUID REFERENCES auth.users(id),
    fecha_cambio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notas TEXT
);

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX idx_productos_categoria ON public.productos_cafetin(categoria);
CREATE INDEX idx_productos_disponible ON public.productos_cafetin(disponible);

CREATE INDEX idx_pedidos_alumno ON public.pedidos_cafetin(alumno_id);
CREATE INDEX idx_pedidos_estado ON public.pedidos_cafetin(estado);
CREATE INDEX idx_pedidos_fecha ON public.pedidos_cafetin(fecha_pedido);
CREATE INDEX idx_pedidos_padre ON public.pedidos_cafetin(padre_id);

CREATE INDEX idx_items_pedido ON public.items_pedido(pedido_id);
CREATE INDEX idx_items_producto ON public.items_pedido(producto_id);

CREATE INDEX idx_historial_pedido ON public.historial_estado_pedido(pedido_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.productos_cafetin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos_cafetin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial_estado_pedido ENABLE ROW LEVEL SECURITY;

-- Políticas para productos_cafetin
DROP POLICY IF EXISTS "Todos pueden ver productos disponibles" ON public.productos_cafetin;
CREATE POLICY "Todos pueden ver productos disponibles"
    ON public.productos_cafetin
    FOR SELECT
    USING (disponible = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Personal del cafetín puede gestionar productos" ON public.productos_cafetin;
CREATE POLICY "Personal del cafetín puede gestionar productos"
    ON public.productos_cafetin
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'personal')
        )
    );

-- Políticas para pedidos_cafetin
DROP POLICY IF EXISTS "Alumnos pueden ver sus propios pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Alumnos pueden ver sus propios pedidos"
    ON public.pedidos_cafetin
    FOR SELECT
    USING (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Alumnos pueden crear pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Alumnos pueden crear pedidos"
    ON public.pedidos_cafetin
    FOR INSERT
    WITH CHECK (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Personal puede ver todos los pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Personal puede ver todos los pedidos"
    ON public.pedidos_cafetin
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'personal')
        )
    );

DROP POLICY IF EXISTS "Personal puede actualizar pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Personal puede actualizar pedidos"
    ON public.pedidos_cafetin
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'personal')
        )
    );

DROP POLICY IF EXISTS "Padres pueden ver pedidos de sus hijos" ON public.pedidos_cafetin;
CREATE POLICY "Padres pueden ver pedidos de sus hijos"
    ON public.pedidos_cafetin
    FOR SELECT
    USING (auth.uid() = padre_id);

DROP POLICY IF EXISTS "Padres pueden aprobar pedidos de sus hijos" ON public.pedidos_cafetin;
CREATE POLICY "Padres pueden aprobar pedidos de sus hijos"
    ON public.pedidos_cafetin
    FOR UPDATE
    USING (auth.uid() = padre_id);

-- Políticas para items_pedido
DROP POLICY IF EXISTS "Ver items de pedidos propios" ON public.items_pedido;
CREATE POLICY "Ver items de pedidos propios"
    ON public.items_pedido
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.pedidos_cafetin
            WHERE id = items_pedido.pedido_id 
            AND (alumno_id = auth.uid() OR padre_id = auth.uid())
        )
        OR
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'personal')
        )
    );

DROP POLICY IF EXISTS "Crear items de pedido" ON public.items_pedido;
CREATE POLICY "Crear items de pedido"
    ON public.items_pedido
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.pedidos_cafetin
            WHERE id = items_pedido.pedido_id AND alumno_id = auth.uid()
        )
    );

-- Políticas para historial_estado_pedido
DROP POLICY IF EXISTS "Ver historial de pedidos" ON public.historial_estado_pedido;
CREATE POLICY "Ver historial de pedidos"
    ON public.historial_estado_pedido
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.pedidos_cafetin
            WHERE id = historial_estado_pedido.pedido_id 
            AND (alumno_id = auth.uid() OR padre_id = auth.uid())
        )
        OR
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'personal')
        )
    );

DROP POLICY IF EXISTS "Personal puede crear historial" ON public.historial_estado_pedido;
CREATE POLICY "Personal puede crear historial"
    ON public.historial_estado_pedido
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'personal')
        )
    );

-- ============================================
-- FUNCIÓN PARA REGISTRAR CAMBIO DE ESTADO
-- ============================================

CREATE OR REPLACE FUNCTION registrar_cambio_estado_pedido()
RETURNS TRIGGER AS $$
BEGIN
    -- Solo registrar si el estado cambió
    IF OLD.estado IS DISTINCT FROM NEW.estado THEN
        INSERT INTO public.historial_estado_pedido (
            pedido_id,
            estado_anterior,
            estado_nuevo,
            cambiado_por
        ) VALUES (
            NEW.id,
            OLD.estado,
            NEW.estado,
            auth.uid()
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para registrar cambios de estado automáticamente
DROP TRIGGER IF EXISTS trigger_registrar_cambio_estado ON public.pedidos_cafetin;
CREATE TRIGGER trigger_registrar_cambio_estado
    AFTER UPDATE OF estado ON public.pedidos_cafetin
    FOR EACH ROW
    EXECUTE FUNCTION registrar_cambio_estado_pedido();

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

-- Insertar productos de ejemplo
INSERT INTO public.productos_cafetin (nombre, descripcion, precio, categoria, disponible)
VALUES 
    ('Sandwich Especial', 'Sandwich con jamón, queso, tomate y lechuga', 3.50, 'platos', true),
    ('Ensalada China', 'Ensalada fresca con pollo y vegetales', 4.00, 'platos', true),
    ('Gelatina de Falla', 'Gelatina casera de varios sabores', 1.50, 'postres', true),
    ('Banda de Agua', 'Botella de agua mineral 500ml', 0.75, 'bebidas', true),
    ('Jugo de Naranja', 'Jugo natural de naranja', 1.25, 'bebidas', true),
    ('Preparado De Carne', 'Plato preparado con carne y acompañantes', 5.50, 'platos', true),
    ('Pagar en Marcos', 'Empanada de carne', 2.00, 'snacks', true),
    ('Bodegon Negro', 'Refresco oscuro 355ml', 1.00, 'bebidas', true)
ON CONFLICT DO NOTHING;

-- ============================================
-- COMENTARIOS
-- ============================================

COMMENT ON TABLE public.productos_cafetin IS 'Productos disponibles en el cafetín';
COMMENT ON TABLE public.pedidos_cafetin IS 'Pedidos realizados por estudiantes';
COMMENT ON TABLE public.items_pedido IS 'Items/productos de cada pedido';
COMMENT ON TABLE public.historial_estado_pedido IS 'Historial de cambios de estado de pedidos';

COMMENT ON COLUMN public.pedidos_cafetin.estado IS 'Estado del pedido: pendiente, preparando, listo, entregado, cancelado';
COMMENT ON COLUMN public.pedidos_cafetin.aprobado_por_padre IS 'Indica si el padre aprobó el pedido';

