-- ============================================
-- MÓDULO CAFETÍN - TABLAS ACTUALIZADAS
-- Compatible con la estructura actual (profiles)
-- ============================================

-- ============================================
-- TABLAS
-- ============================================

-- Tabla: productos_cafetin
CREATE TABLE IF NOT EXISTS public.cafetin_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    categoria TEXT NOT NULL DEFAULT 'platos', -- 'platos', 'bebidas', 'snacks', 'postres'
    disponible BOOLEAN DEFAULT true,
    imagen_url TEXT, -- Puede almacenar base64 o URL
    stock INTEGER DEFAULT 0,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: pedidos_cafetin
CREATE TABLE IF NOT EXISTS public.cafetin_pedidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alumno_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    total DECIMAL(10, 2) NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'preparando', 'listo', 'entregado', 'cancelado')),
    metodo_pago TEXT, -- 'pago_movil', 'efectivo', 'transferencia'
    referencia_pago TEXT,
    banco TEXT,
    telefono_pago TEXT,
    fecha_pago DATE,
    aprobado_por_padre BOOLEAN DEFAULT false,
    padre_id UUID REFERENCES public.profiles(id),
    fecha_aprobacion TIMESTAMP WITH TIME ZONE,
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: items_pedido_cafetin
CREATE TABLE IF NOT EXISTS public.cafetin_items_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.cafetin_pedidos(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES public.cafetin_items(id) ON DELETE CASCADE,
    cantidad INTEGER NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: historial_estado_pedido_cafetin
CREATE TABLE IF NOT EXISTS public.cafetin_historial_estado (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.cafetin_pedidos(id) ON DELETE CASCADE,
    estado_anterior TEXT,
    estado_nuevo TEXT NOT NULL,
    cambiado_por UUID REFERENCES public.profiles(id),
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_cafetin_items_categoria ON public.cafetin_items(categoria);
CREATE INDEX IF NOT EXISTS idx_cafetin_items_disponible ON public.cafetin_items(disponible);
CREATE INDEX IF NOT EXISTS idx_cafetin_items_created ON public.cafetin_items(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_cafetin_pedidos_alumno ON public.cafetin_pedidos(alumno_id);
CREATE INDEX IF NOT EXISTS idx_cafetin_pedidos_estado ON public.cafetin_pedidos(estado);
CREATE INDEX IF NOT EXISTS idx_cafetin_pedidos_fecha ON public.cafetin_pedidos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cafetin_pedidos_padre ON public.cafetin_pedidos(padre_id);

CREATE INDEX IF NOT EXISTS idx_cafetin_items_pedido_pedido ON public.cafetin_items_pedido(pedido_id);
CREATE INDEX IF NOT EXISTS idx_cafetin_items_pedido_producto ON public.cafetin_items_pedido(producto_id);

CREATE INDEX IF NOT EXISTS idx_cafetin_historial_pedido ON public.cafetin_historial_estado(pedido_id);
CREATE INDEX IF NOT EXISTS idx_cafetin_historial_fecha ON public.cafetin_historial_estado(created_at DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.cafetin_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafetin_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafetin_items_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafetin_historial_estado ENABLE ROW LEVEL SECURITY;

-- Políticas para cafetin_items
DROP POLICY IF EXISTS "Todos pueden ver productos disponibles" ON public.cafetin_items;
CREATE POLICY "Todos pueden ver productos disponibles"
    ON public.cafetin_items
    FOR SELECT
    USING (disponible = true OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
    ));

DROP POLICY IF EXISTS "Personal puede gestionar productos" ON public.cafetin_items;
CREATE POLICY "Personal puede gestionar productos"
    ON public.cafetin_items
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Políticas para cafetin_pedidos
DROP POLICY IF EXISTS "Usuarios pueden ver sus propios pedidos" ON public.cafetin_pedidos;
CREATE POLICY "Usuarios pueden ver sus propios pedidos"
    ON public.cafetin_pedidos
    FOR SELECT
    USING (auth.uid() = alumno_id OR auth.uid() = padre_id);

DROP POLICY IF EXISTS "Usuarios pueden crear pedidos" ON public.cafetin_pedidos;
CREATE POLICY "Usuarios pueden crear pedidos"
    ON public.cafetin_pedidos
    FOR INSERT
    WITH CHECK (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Personal puede ver todos los pedidos" ON public.cafetin_pedidos;
CREATE POLICY "Personal puede ver todos los pedidos"
    ON public.cafetin_pedidos
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

DROP POLICY IF EXISTS "Personal puede actualizar pedidos" ON public.cafetin_pedidos;
CREATE POLICY "Personal puede actualizar pedidos"
    ON public.cafetin_pedidos
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

DROP POLICY IF EXISTS "Padres pueden aprobar pedidos" ON public.cafetin_pedidos;
CREATE POLICY "Padres pueden aprobar pedidos"
    ON public.cafetin_pedidos
    FOR UPDATE
    USING (auth.uid() = padre_id)
    WITH CHECK (auth.uid() = padre_id);

-- Políticas para cafetin_items_pedido
DROP POLICY IF EXISTS "Ver items de pedidos propios" ON public.cafetin_items_pedido;
CREATE POLICY "Ver items de pedidos propios"
    ON public.cafetin_items_pedido
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.cafetin_pedidos
            WHERE id = cafetin_items_pedido.pedido_id 
            AND (alumno_id = auth.uid() OR padre_id = auth.uid())
        )
        OR
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

DROP POLICY IF EXISTS "Crear items de pedido" ON public.cafetin_items_pedido;
CREATE POLICY "Crear items de pedido"
    ON public.cafetin_items_pedido
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.cafetin_pedidos
            WHERE id = cafetin_items_pedido.pedido_id AND alumno_id = auth.uid()
        )
    );

-- Políticas para cafetin_historial_estado
DROP POLICY IF EXISTS "Ver historial de pedidos" ON public.cafetin_historial_estado;
CREATE POLICY "Ver historial de pedidos"
    ON public.cafetin_historial_estado
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.cafetin_pedidos
            WHERE id = cafetin_historial_estado.pedido_id 
            AND (alumno_id = auth.uid() OR padre_id = auth.uid())
        )
        OR
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

DROP POLICY IF EXISTS "Personal puede crear historial" ON public.cafetin_historial_estado;
CREATE POLICY "Personal puede crear historial"
    ON public.cafetin_historial_estado
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- ============================================
-- FUNCIÓN PARA REGISTRAR CAMBIO DE ESTADO
-- ============================================

CREATE OR REPLACE FUNCTION registrar_cambio_estado_cafetin()
RETURNS TRIGGER AS $$
BEGIN
    -- Solo registrar si el estado cambió
    IF OLD.estado IS DISTINCT FROM NEW.estado THEN
        INSERT INTO public.cafetin_historial_estado (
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
    
    -- Actualizar updated_at
    NEW.updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para registrar cambios de estado automáticamente
DROP TRIGGER IF EXISTS trigger_registrar_cambio_estado_cafetin ON public.cafetin_pedidos;
CREATE TRIGGER trigger_registrar_cambio_estado_cafetin
    AFTER UPDATE OF estado ON public.cafetin_pedidos
    FOR EACH ROW
    EXECUTE FUNCTION registrar_cambio_estado_cafetin();

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION actualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_actualizar_updated_at_items ON public.cafetin_items;
CREATE TRIGGER trigger_actualizar_updated_at_items
    BEFORE UPDATE ON public.cafetin_items
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_updated_at();

-- ============================================
-- DATOS DE EJEMPLO (Opcional)
-- ============================================

-- Insertar productos de ejemplo
INSERT INTO public.cafetin_items (nombre, descripcion, precio, categoria, disponible, stock)
VALUES 
    ('Sándwich de Pollo', 'Delicioso sándwich con pollo, lechuga y tomate', 5.00, 'platos', true, 20),
    ('Empanada de Carne', 'Empanada horneada rellena de carne', 2.00, 'snacks', true, 50),
    ('Jugo de Naranja', 'Jugo natural de naranja recién exprimido', 2.00, 'bebidas', true, 30),
    ('Botella de Agua', 'Agua mineral 500ml', 1.50, 'bebidas', true, 100),
    ('Ensalada César', 'Ensalada fresca con pollo y aderezo césar', 6.00, 'platos', true, 15),
    ('Refresco Negro', 'Refresco oscuro 355ml', 1.50, 'bebidas', true, 50),
    ('Croissant de Jamón y Queso', 'Croissant horneado relleno', 3.50, 'snacks', true, 25),
    ('Café con Leche', 'Café caliente con leche', 2.00, 'bebidas', true, 40)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- COMENTARIOS
-- ============================================

COMMENT ON TABLE public.cafetin_items IS 'Productos disponibles en el cafetín escolar';
COMMENT ON TABLE public.cafetin_pedidos IS 'Pedidos realizados por estudiantes y personal';
COMMENT ON TABLE public.cafetin_items_pedido IS 'Items individuales de cada pedido';
COMMENT ON TABLE public.cafetin_historial_estado IS 'Historial de cambios de estado de pedidos';

COMMENT ON COLUMN public.cafetin_pedidos.estado IS 'Estado del pedido: pendiente, preparando, listo, entregado, cancelado';
COMMENT ON COLUMN public.cafetin_pedidos.aprobado_por_padre IS 'Indica si el padre/representante aprobó el pedido';
COMMENT ON COLUMN public.cafetin_items.imagen_url IS 'URL o imagen en base64 del producto';
COMMENT ON COLUMN public.cafetin_items.stock IS 'Cantidad disponible en inventario (0 = ilimitado)';

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

-- Dar permisos a usuarios autenticados
GRANT SELECT ON public.cafetin_items TO authenticated;
GRANT SELECT, INSERT ON public.cafetin_pedidos TO authenticated;
GRANT SELECT, INSERT ON public.cafetin_items_pedido TO authenticated;
GRANT SELECT ON public.cafetin_historial_estado TO authenticated;

-- Dar permisos adicionales a service_role (para admin)
GRANT ALL ON public.cafetin_items TO service_role;
GRANT ALL ON public.cafetin_pedidos TO service_role;
GRANT ALL ON public.cafetin_items_pedido TO service_role;
GRANT ALL ON public.cafetin_historial_estado TO service_role;

