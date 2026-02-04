-- ============================================
-- MÓDULO CAFETÍN COMPLETO - TABLAS ACTUALIZADAS
-- ============================================

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLA: productos_cafetin
-- ============================================
CREATE TABLE IF NOT EXISTS public.productos_cafetin (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL CHECK (precio >= 0),
    categoria TEXT NOT NULL CHECK (categoria IN ('platos', 'bebidas', 'snacks', 'postres')),
    disponible BOOLEAN DEFAULT true,
    imagen_url TEXT, -- Puede ser base64 o URL
    stock INTEGER DEFAULT 999, -- Para gestión de inventario
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA: pedidos_cafetin
-- ============================================
CREATE TABLE IF NOT EXISTS public.pedidos_cafetin (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alumno_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'preparando', 'listo', 'entregado', 'cancelado')),
    metodo_pago TEXT DEFAULT 'pago_movil', -- 'pago_movil', 'efectivo', 'transferencia'
    referencia_pago TEXT,
    banco TEXT,
    telefono_pago TEXT,
    fecha_pago DATE,
    aprobado_por_padre BOOLEAN DEFAULT false,
    padre_id UUID REFERENCES auth.users(id),
    fecha_aprobacion TIMESTAMP WITH TIME ZONE,
    fecha_pedido TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notas TEXT
);

-- ============================================
-- TABLA: items_pedido
-- ============================================
CREATE TABLE IF NOT EXISTS public.items_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES public.pedidos_cafetin(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES public.productos_cafetin(id) ON DELETE CASCADE,
    cantidad INTEGER NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    precio_unitario DECIMAL(10, 2) NOT NULL CHECK (precio_unitario >= 0),
    subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA: historial_estado_pedido
-- ============================================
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
-- ÍNDICES PARA OPTIMIZAR CONSULTAS
-- ============================================

-- Productos
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON public.productos_cafetin(categoria);
CREATE INDEX IF NOT EXISTS idx_productos_disponible ON public.productos_cafetin(disponible);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON public.productos_cafetin(nombre);

-- Pedidos
CREATE INDEX IF NOT EXISTS idx_pedidos_alumno ON public.pedidos_cafetin(alumno_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON public.pedidos_cafetin(estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha ON public.pedidos_cafetin(fecha_pedido DESC);
CREATE INDEX IF NOT EXISTS idx_pedidos_padre ON public.pedidos_cafetin(padre_id);

-- Items de pedido
CREATE INDEX IF NOT EXISTS idx_items_pedido ON public.items_pedido(pedido_id);
CREATE INDEX IF NOT EXISTS idx_items_producto ON public.items_pedido(producto_id);

-- Historial
CREATE INDEX IF NOT EXISTS idx_historial_pedido ON public.historial_estado_pedido(pedido_id);
CREATE INDEX IF NOT EXISTS idx_historial_fecha ON public.historial_estado_pedido(fecha_cambio DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.productos_cafetin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos_cafetin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial_estado_pedido ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS: productos_cafetin
-- ============================================

-- Todos pueden ver productos disponibles
DROP POLICY IF EXISTS "Todos pueden ver productos disponibles" ON public.productos_cafetin;
CREATE POLICY "Todos pueden ver productos disponibles"
    ON public.productos_cafetin
    FOR SELECT
    USING (disponible = true OR auth.uid() IS NOT NULL);

-- Admin y personal pueden ver todos los productos
DROP POLICY IF EXISTS "Admin puede ver todos los productos" ON public.productos_cafetin;
CREATE POLICY "Admin puede ver todos los productos"
    ON public.productos_cafetin
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Admin y personal pueden insertar productos
DROP POLICY IF EXISTS "Admin puede insertar productos" ON public.productos_cafetin;
CREATE POLICY "Admin puede insertar productos"
    ON public.productos_cafetin
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Admin y personal pueden actualizar productos
DROP POLICY IF EXISTS "Admin puede actualizar productos" ON public.productos_cafetin;
CREATE POLICY "Admin puede actualizar productos"
    ON public.productos_cafetin
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- ============================================
-- POLÍTICAS: pedidos_cafetin
-- ============================================

-- Alumnos pueden ver sus propios pedidos
DROP POLICY IF EXISTS "Alumnos pueden ver sus propios pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Alumnos pueden ver sus propios pedidos"
    ON public.pedidos_cafetin
    FOR SELECT
    USING (auth.uid() = alumno_id);

-- Alumnos pueden crear pedidos
DROP POLICY IF EXISTS "Alumnos pueden crear pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Alumnos pueden crear pedidos"
    ON public.pedidos_cafetin
    FOR INSERT
    WITH CHECK (auth.uid() = alumno_id);

-- Personal puede ver todos los pedidos
DROP POLICY IF EXISTS "Personal puede ver todos los pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Personal puede ver todos los pedidos"
    ON public.pedidos_cafetin
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Personal puede actualizar pedidos
DROP POLICY IF EXISTS "Personal puede actualizar pedidos" ON public.pedidos_cafetin;
CREATE POLICY "Personal puede actualizar pedidos"
    ON public.pedidos_cafetin
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Padres pueden ver pedidos de sus hijos
DROP POLICY IF EXISTS "Padres pueden ver pedidos de sus hijos" ON public.pedidos_cafetin;
CREATE POLICY "Padres pueden ver pedidos de sus hijos"
    ON public.pedidos_cafetin
    FOR SELECT
    USING (auth.uid() = padre_id);

-- Padres pueden aprobar pedidos de sus hijos
DROP POLICY IF EXISTS "Padres pueden aprobar pedidos de sus hijos" ON public.pedidos_cafetin;
CREATE POLICY "Padres pueden aprobar pedidos de sus hijos"
    ON public.pedidos_cafetin
    FOR UPDATE
    USING (auth.uid() = padre_id);

-- ============================================
-- POLÍTICAS: items_pedido
-- ============================================

-- Ver items de pedidos propios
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
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Crear items de pedido
DROP POLICY IF EXISTS "Crear items de pedido" ON public.items_pedido;
CREATE POLICY "Crear items de pedido"
    ON public.items_pedido
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.pedidos_cafetin
            WHERE id = items_pedido.pedido_id AND alumno_id = auth.uid()
        )
        OR
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- ============================================
-- POLÍTICAS: historial_estado_pedido
-- ============================================

-- Ver historial de pedidos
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
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- Personal puede crear historial
DROP POLICY IF EXISTS "Personal puede crear historial" ON public.historial_estado_pedido;
CREATE POLICY "Personal puede crear historial"
    ON public.historial_estado_pedido
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'personal_cafetin', 'coordinador')
        )
    );

-- ============================================
-- FUNCIÓN PARA TRIGGER DE CAMBIO DE ESTADO
-- ============================================

-- Función para registrar cambios de estado automáticamente
CREATE OR REPLACE FUNCTION public.registrar_cambio_estado_pedido()
RETURNS TRIGGER AS $$
BEGIN
    -- Solo registrar si el estado cambió
    IF OLD.estado IS DISTINCT FROM NEW.estado THEN
        INSERT INTO public.historial_estado_pedido (
            pedido_id,
            estado_anterior,
            estado_nuevo,
            cambiado_por,
            notas
        ) VALUES (
            NEW.id,
            OLD.estado,
            NEW.estado,
            auth.uid(),
            'Cambio automático de estado'
        );
    END IF;
    
    -- Actualizar updated_at
    NEW.updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para registrar cambios de estado automáticamente
DROP TRIGGER IF EXISTS trigger_registrar_cambio_estado ON public.pedidos_cafetin;
CREATE TRIGGER trigger_registrar_cambio_estado
    AFTER UPDATE OF estado ON public.pedidos_cafetin
    FOR EACH ROW
    EXECUTE FUNCTION public.registrar_cambio_estado_pedido();

-- ============================================
-- FUNCIÓN PARA ACTUALIZAR updated_at
-- ============================================

CREATE OR REPLACE FUNCTION public.actualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para productos
DROP TRIGGER IF EXISTS trigger_productos_updated_at ON public.productos_cafetin;
CREATE TRIGGER trigger_productos_updated_at
    BEFORE UPDATE ON public.productos_cafetin
    FOR EACH ROW
    EXECUTE FUNCTION public.actualizar_updated_at();

-- ============================================
-- DATOS DE EJEMPLO (OPCIONAL)
-- ============================================

INSERT INTO public.productos_cafetin (nombre, descripcion, precio, categoria, disponible, stock)
VALUES 
    ('Sándwich de Pollo', 'Delicioso sándwich con pollo, lechuga y tomate', 5.00, 'platos', true, 20),
    ('Empanada de Carne', 'Empanada casera de carne molida', 3.00, 'snacks', true, 50),
    ('Jugo de Naranja', 'Jugo natural de naranja recién exprimido', 2.00, 'bebidas', true, 30),
    ('Ensalada César', 'Ensalada César con pollo y aderezo', 6.00, 'platos', true, 15),
    ('Botella de Agua', 'Agua mineral 500ml', 1.50, 'bebidas', true, 100),
    ('Croissant de Jamón y Queso', 'Croissant relleno horneado', 3.50, 'snacks', true, 25),
    ('Café con Leche', 'Café caliente con leche', 2.00, 'bebidas', true, 50),
    ('Brownie', 'Brownie de chocolate casero', 2.50, 'postres', true, 30),
    ('Gelatina', 'Gelatina de varios sabores', 1.50, 'postres', true, 40)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- COMENTARIOS DE DOCUMENTACIÓN
-- ============================================

COMMENT ON TABLE public.productos_cafetin IS 'Productos disponibles en el cafetín escolar';
COMMENT ON TABLE public.pedidos_cafetin IS 'Pedidos realizados por estudiantes';
COMMENT ON TABLE public.items_pedido IS 'Items individuales de cada pedido';
COMMENT ON TABLE public.historial_estado_pedido IS 'Historial de cambios de estado de pedidos para auditoría';

COMMENT ON COLUMN public.productos_cafetin.imagen_url IS 'URL o base64 de la imagen del producto';
COMMENT ON COLUMN public.productos_cafetin.stock IS 'Cantidad disponible en inventario';
COMMENT ON COLUMN public.pedidos_cafetin.estado IS 'Estado del pedido: pendiente → preparando → listo → entregado';
COMMENT ON COLUMN public.pedidos_cafetin.aprobado_por_padre IS 'Indica si el padre/representante aprobó el gasto';
COMMENT ON COLUMN public.pedidos_cafetin.metodo_pago IS 'Método de pago usado: pago_movil, efectivo, transferencia';

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

-- Dar permisos a usuarios autenticados
GRANT SELECT ON public.productos_cafetin TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.pedidos_cafetin TO authenticated;
GRANT SELECT, INSERT ON public.items_pedido TO authenticated;
GRANT SELECT ON public.historial_estado_pedido TO authenticated;

-- ============================================
-- VERIFICACIÓN
-- ============================================

-- Ver tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%cafetin%' OR table_name LIKE '%pedido%'
ORDER BY table_name;

-- Ver columnas de cada tabla
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name IN ('productos_cafetin', 'pedidos_cafetin', 'items_pedido', 'historial_estado_pedido')
ORDER BY table_name, ordinal_position;

