-- ============================================
-- ACTUALIZAR ENUM user_role CON NUEVOS PERFILES
-- ============================================
-- Este script agrega los nuevos perfiles al enum user_role
-- IMPORTANTE: Elimina y recrea las políticas RLS que dependen de role
-- ============================================

-- ============================================
-- PASO 1: ELIMINAR POLÍTICAS QUE DEPENDEN DE role
-- ============================================

-- Políticas de profiles
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Políticas de alumnos
DROP POLICY IF EXISTS "Staff view all alumnos" ON public.alumnos;

-- Políticas de inscripciones
DROP POLICY IF EXISTS "Staff view all inscripciones" ON public.inscripciones;

-- Políticas de documentos
DROP POLICY IF EXISTS "Staff view documents" ON public.documentos;

-- Políticas de cafetin_items
DROP POLICY IF EXISTS "Manage cafetin items" ON public.cafetin_items;

-- Políticas de cafetin_pedidos
DROP POLICY IF EXISTS "Staff view orders" ON public.cafetin_pedidos;
DROP POLICY IF EXISTS "staff update pedido" ON public.cafetin_pedidos;
DROP POLICY IF EXISTS "staff select pedido" ON public.cafetin_pedidos;

-- Políticas de bienes_items
DROP POLICY IF EXISTS "staff insert bienes_items" ON public.bienes_items;
DROP POLICY IF EXISTS "staff update bienes_items" ON public.bienes_items;

-- Políticas de bienes_pedidos
DROP POLICY IF EXISTS "staff select bienes_pedidos" ON public.bienes_pedidos;
DROP POLICY IF EXISTS "staff update bienes_pedidos" ON public.bienes_pedidos;

-- Políticas de deudas
DROP POLICY IF EXISTS "staff_select_deudas" ON public.deudas;
DROP POLICY IF EXISTS "staff_insert_deudas" ON public.deudas;
DROP POLICY IF EXISTS "staff_update_deudas" ON public.deudas;
DROP POLICY IF EXISTS "staff select all deudas" ON public.deudas;
DROP POLICY IF EXISTS "staff insert deudas" ON public.deudas;
DROP POLICY IF EXISTS "staff update deudas" ON public.deudas;

-- Políticas de pagos
DROP POLICY IF EXISTS "staff_select_pagos" ON public.pagos;
DROP POLICY IF EXISTS "staff_update_pagos" ON public.pagos;
DROP POLICY IF EXISTS "staff select all pagos" ON public.pagos;
DROP POLICY IF EXISTS "staff update all pagos" ON public.pagos;

-- Políticas de personal
DROP POLICY IF EXISTS "admin_all_personal" ON public.personal;

-- Políticas de personal (adicionales)
DROP POLICY IF EXISTS "personal_read_own" ON public.personal;

-- Políticas de tipos_cita
DROP POLICY IF EXISTS "admin_all_tipos_cita" ON public.tipos_cita;
DROP POLICY IF EXISTS "public_read_tipos_cita" ON public.tipos_cita;

-- Políticas de citas
DROP POLICY IF EXISTS "admin_all_citas" ON public.citas;
DROP POLICY IF EXISTS "representante_own_citas" ON public.citas;
DROP POLICY IF EXISTS "personal_own_citas" ON public.citas;
DROP POLICY IF EXISTS "representante_insert_citas" ON public.citas;
DROP POLICY IF EXISTS "representante_update_own_citas" ON public.citas;

-- ============================================
-- PASO 2: CREAR NUEVO ENUM CON TODOS LOS VALORES
-- ============================================

DO $$ BEGIN
    CREATE TYPE user_role_new AS ENUM (
        'admin',
        'profesor',
        'representante',
        'estudiante',
        'nuevo_alumno',
        'administrativo',
        'mantenimiento',
        'cafetin',
        'tienda',
        'cobranza',
        'coordinador',
        'personal_apoyo'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- PASO 3: AGREGAR COLUMNA TEMPORAL Y MIGRAR DATOS
-- ============================================

-- Agregar columna temporal con el nuevo tipo
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role_new user_role_new;

-- Migrar datos existentes
UPDATE public.profiles 
SET role_new = CASE 
    WHEN role::text = 'admin' THEN 'admin'::user_role_new
    WHEN role::text = 'profesor' THEN 'profesor'::user_role_new
    WHEN role::text = 'representante' THEN 'representante'::user_role_new
    WHEN role::text = 'estudiante' THEN 'estudiante'::user_role_new
    WHEN role::text = 'nuevo_alumno' THEN 'nuevo_alumno'::user_role_new
    ELSE 'nuevo_alumno'::user_role_new
END
WHERE role_new IS NULL;

-- ============================================
-- PASO 4: ELIMINAR COLUMNA ANTIGUA Y RENOMBRAR
-- ============================================

-- Eliminar la columna antigua
ALTER TABLE public.profiles DROP COLUMN IF EXISTS role;

-- Renombrar la nueva columna
ALTER TABLE public.profiles RENAME COLUMN role_new TO role;

-- ============================================
-- PASO 5: ELIMINAR ENUM ANTIGUO Y RENOMBRAR EL NUEVO
-- ============================================

-- Eliminar el enum antiguo
DROP TYPE IF EXISTS user_role;

-- Renombrar el nuevo enum
ALTER TYPE user_role_new RENAME TO user_role;

-- ============================================
-- PASO 6: ESTABLECER NOT NULL Y DEFAULT
-- ============================================

ALTER TABLE public.profiles ALTER COLUMN role SET NOT NULL;
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'nuevo_alumno'::user_role;

-- ============================================
-- PASO 7: CREAR FUNCIÓN HELPER PARA EVITAR RECURSIÓN
-- ============================================

-- Eliminar funciones antiguas si existen
DROP FUNCTION IF EXISTS public.is_admin(UUID);
DROP FUNCTION IF EXISTS public.has_role(UUID, TEXT[]);

-- Función helper para verificar si el usuario es admin
-- Usa SECURITY DEFINER para evitar recursión en políticas RLS
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = user_id 
    AND role = 'admin'
  );
END;
$$;

-- Función helper para verificar si el usuario tiene un rol específico
CREATE OR REPLACE FUNCTION public.has_role(user_id UUID, roles TEXT[])
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = user_id 
    AND role::TEXT = ANY(roles)
  );
END;
$$;

-- ============================================
-- PASO 8: RECREAR POLÍTICAS RLS
-- ============================================

-- Políticas de profiles (usando función helper para evitar recursión)
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Políticas de alumnos
CREATE POLICY "Staff view all alumnos" ON public.alumnos
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor']));

-- Políticas de inscripciones
CREATE POLICY "Staff view all inscripciones" ON public.inscripciones
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor']));

-- Políticas de documentos
CREATE POLICY "Staff view documents" ON public.documentos
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor']));

-- Políticas de cafetin_items
CREATE POLICY "Manage cafetin items" ON public.cafetin_items
  FOR ALL USING (public.is_admin(auth.uid()));

-- Políticas de cafetin_pedidos
CREATE POLICY "Staff view orders" ON public.cafetin_pedidos
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor', 'cafetin']));

CREATE POLICY "staff update pedido" ON public.cafetin_pedidos
  FOR UPDATE USING (public.has_role(auth.uid(), ARRAY['admin', 'cafetin']));

CREATE POLICY "staff select pedido" ON public.cafetin_pedidos
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor', 'cafetin']));

-- Políticas de bienes_items
CREATE POLICY "staff insert bienes_items" ON public.bienes_items
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), ARRAY['admin', 'profesor']));

CREATE POLICY "staff update bienes_items" ON public.bienes_items
  FOR UPDATE USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor']));

-- Políticas de bienes_pedidos
CREATE POLICY "staff select bienes_pedidos" ON public.bienes_pedidos
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'profesor', 'tienda']));

CREATE POLICY "staff update bienes_pedidos" ON public.bienes_pedidos
  FOR UPDATE USING (public.has_role(auth.uid(), ARRAY['admin', 'tienda']));

-- Políticas de deudas
CREATE POLICY "staff_select_deudas" ON public.deudas
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'cobranza']));

CREATE POLICY "staff_insert_deudas" ON public.deudas
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), ARRAY['admin', 'cobranza']));

CREATE POLICY "staff_update_deudas" ON public.deudas
  FOR UPDATE USING (public.has_role(auth.uid(), ARRAY['admin', 'cobranza']));

-- Políticas de pagos
CREATE POLICY "staff_select_pagos" ON public.pagos
  FOR SELECT USING (public.has_role(auth.uid(), ARRAY['admin', 'cobranza']));

CREATE POLICY "staff_update_pagos" ON public.pagos
  FOR UPDATE USING (public.has_role(auth.uid(), ARRAY['admin', 'cobranza']));

-- Políticas de personal
CREATE POLICY "admin_all_personal" ON public.personal
  FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "personal_read_own" ON public.personal
  FOR SELECT USING (user_id = auth.uid());

-- Políticas de tipos_cita
CREATE POLICY "admin_all_tipos_cita" ON public.tipos_cita
  FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "public_read_tipos_cita" ON public.tipos_cita
  FOR SELECT USING (activo = true);

-- Políticas de citas
CREATE POLICY "admin_all_citas" ON public.citas
  FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "representante_own_citas" ON public.citas
  FOR SELECT USING (representante_id = auth.uid());

CREATE POLICY "personal_own_citas" ON public.citas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 
      FROM public.personal 
      WHERE id = citas.personal_id 
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "representante_insert_citas" ON public.citas
  FOR INSERT WITH CHECK (representante_id = auth.uid());

CREATE POLICY "representante_update_own_citas" ON public.citas
  FOR UPDATE USING (representante_id = auth.uid());

-- ============================================
-- VERIFICACIÓN
-- ============================================

-- Verificar que todo esté correcto
SELECT 
    column_name, 
    data_type, 
    udt_name,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name = 'role';

-- Verificar los valores del enum
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'user_role'::regtype 
ORDER BY enumsortorder;

-- ============================================
-- NOTAS:
-- ============================================
-- Los nuevos perfiles disponibles son:
-- - administrativo: Personal administrativo
-- - mantenimiento: Personal de mantenimiento
-- - cafetin: Personal del cafetín (puede ver y actualizar pedidos)
-- - tienda: Personal de tienda (puede ver y actualizar pedidos de bienes)
-- - cobranza: Personal de cobranza (puede ver y gestionar deudas y pagos)
-- - coordinador: Coordinador académico
-- - personal_apoyo: Personal de apoyo
-- ============================================
